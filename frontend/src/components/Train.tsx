import React, { useEffect, useRef, useState } from "react";
import { Group, Rect, Text } from "react-konva";

// Type definitions
type Point = {
  x: number;
  y: number;
};

interface SignalType {
  id: number;
  x: number;
  y: number;
}

interface TrackDefinition {
  id: string;
  points: number[]; // [x1, y1, x2, y2] format
}

interface TrainProps {
  x: number;
  y: number;
  label: string;
  colour?: string;
  speed?: number; // pixels per second
  signals: SignalType[];
  signalStates: Record<number, boolean>; // true = RED signal
  assignedSignals?: (string | number)[];
  detectionDistance?: number; // detection range in pixels
  verticalTolerance?: number;
  debug?: boolean;
  route?: string[]; // sequence of track IDs to follow
  tracksData?: TrackDefinition[];
  loop?: boolean; // whether to loop at route end
}

// Constants
const EPSILON = 1e-6;
const TRAIN_WIDTH = 50;
const TRAIN_HEIGHT = 25;

// Utility functions
const calculateDistance = (pointA: Point, pointB: Point): number => {
  const deltaX = pointA.x - pointB.x;
  const deltaY = pointA.y - pointB.y;
  return Math.sqrt(deltaX * deltaX + deltaY * deltaY);
};

const projectPointOnSegment = (
  point: Point,
  segmentStart: Point,
  segmentEnd: Point
) => {
  const vectorX = segmentEnd.x - segmentStart.x;
  const vectorY = segmentEnd.y - segmentStart.y;
  const lengthSquared = vectorX * vectorX + vectorY * vectorY;

  if (lengthSquared < EPSILON) {
    return { point: { ...segmentStart }, t: 0 };
  }

  const rawT =
    ((point.x - segmentStart.x) * vectorX +
      (point.y - segmentStart.y) * vectorY) /
    lengthSquared;
  const clampedT = Math.max(0, Math.min(1, rawT));

  return {
    point: {
      x: segmentStart.x + vectorX * clampedT,
      y: segmentStart.y + vectorY * clampedT,
    },
    t: clampedT,
  };
};

const arePointsEqual = (
  pointA: Point | null,
  pointB: Point | null
): boolean => {
  if (!pointA || !pointB) return false;
  return (
    Math.abs(pointA.x - pointB.x) < 0.5 && Math.abs(pointA.y - pointB.y) < 0.5
  );
};

const Train: React.FC<TrainProps> = ({
  x,
  y,
  label,
  colour = "blue",
  speed = 100,
  signals,
  signalStates,
  assignedSignals,
  detectionDistance = 40,
  debug = false,
  route = [],
  tracksData = [],
  loop = false,
}) => {
  // Refs for animation state
  const polylineRef = useRef<Point[]>([]);
  const segmentIndexRef = useRef<number>(0);
  const positionRef = useRef<Point>({ x, y });
  const pausedRef = useRef<boolean>(false);
  const pausedForSignalRef = useRef<number | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number | null>(null);

  // State for forcing re-renders
  const [, setRenderTick] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  /**
   * Build polyline path from route and track data
   */
  const buildPolyline = (): void => {
    // Fallback if no valid route or track data
    if (!route?.length || !tracksData?.length) {
      polylineRef.current = [
        { x, y },
        { x: x + 1000, y },
      ];
      segmentIndexRef.current = 0;
      positionRef.current = { x, y };
      return;
    }

    const findTrack = (trackId: string) =>
      tracksData.find((track) => track.id === trackId) || null;

    const pathPoints: Point[] = [];
    let previousPoint: Point = { x, y };
    pathPoints.push(previousPoint);

    console.log("Train", label, "received route:", route);

    // Process each track in the route
    for (let routeIndex = 0; routeIndex < route.length; routeIndex++) {
      const trackId = route[routeIndex];
      const currentTrack = findTrack(trackId);
      if (!currentTrack) continue;

      const [startX, startY, endX, endY] = currentTrack.points;
      const trackStart: Point = { x: startX, y: startY };
      const trackEnd: Point = { x: endX, y: endY };

      // Find entry point on current track
      const entryProjection = projectPointOnSegment(
        previousPoint,
        trackStart,
        trackEnd
      );
      const entryPoint = entryProjection.point;

      // Determine exit point
      let exitPoint: Point = trackEnd;

      // If there's a next track, find connection point
      if (routeIndex < route.length - 1) {
        const nextTrack = findTrack(route[routeIndex + 1]);
        if (nextTrack) {
          const [nextStartX, nextStartY, nextEndX, nextEndY] = nextTrack.points;
          const nextTrackStart: Point = { x: nextStartX, y: nextStartY };
          const nextTrackEnd: Point = { x: nextEndX, y: nextEndY };

          // Project both endpoints of next track onto current track
          const projectionStart = projectPointOnSegment(
            nextTrackStart,
            trackStart,
            trackEnd
          );
          const projectionEnd = projectPointOnSegment(
            nextTrackEnd,
            trackStart,
            trackEnd
          );

          const candidates = [
            { projection: projectionStart, original: nextTrackStart },
            { projection: projectionEnd, original: nextTrackEnd },
          ];

          // Sort by distance and position
          candidates.sort((candidateA, candidateB) => {
            const distanceA = calculateDistance(
              candidateA.projection.point,
              candidateA.original
            );
            const distanceB = calculateDistance(
              candidateB.projection.point,
              candidateB.original
            );

            if (Math.abs(distanceA - distanceB) > EPSILON) {
              return distanceA - distanceB;
            }
            return candidateA.projection.t - candidateB.projection.t;
          });

          const bestCandidate = candidates[0];
          if (
            calculateDistance(
              bestCandidate.projection.point,
              bestCandidate.original
            ) <= 5
          ) {
            if (bestCandidate.projection.t >= entryProjection.t - 1e-3) {
              exitPoint = bestCandidate.projection.point;
            }
          }
        }
      }

      // Add points to path
      if (!arePointsEqual(pathPoints[pathPoints.length - 1], entryPoint)) {
        pathPoints.push(entryPoint);
      }
      if (!arePointsEqual(pathPoints[pathPoints.length - 1], exitPoint)) {
        pathPoints.push(exitPoint);
      }

      previousPoint = exitPoint;
    }

    // Remove duplicate consecutive points
    const compactedPath: Point[] = [];
    for (const point of pathPoints) {
      if (
        compactedPath.length === 0 ||
        !arePointsEqual(compactedPath[compactedPath.length - 1], point)
      ) {
        compactedPath.push(point);
      }
    }

    polylineRef.current = compactedPath;
    segmentIndexRef.current = 0;
    positionRef.current = compactedPath[0] || { x, y };
  };

  // Rebuild polyline when dependencies change
  useEffect(() => {
    buildPolyline();
    setRenderTick((tick) => tick + 1);
  }, [route?.join("|"), x, y]);

  /**
   * Get normalized direction vector for current segment
   */
  const getCurrentSegmentDirection = (): Point => {
    const polyline = polylineRef.current;
    const segmentIndex = segmentIndexRef.current;

    if (!polyline || polyline.length < 2) {
      return { x: 1, y: 0 };
    }

    const startPoint =
      polyline[Math.max(0, Math.min(segmentIndex, polyline.length - 2))];
    const endPoint =
      polyline[Math.max(1, Math.min(segmentIndex + 1, polyline.length - 1))];

    const vectorX = endPoint.x - startPoint.x;
    const vectorY = endPoint.y - startPoint.y;
    const magnitude = Math.sqrt(vectorX * vectorX + vectorY * vectorY) || 1;

    return {
      x: vectorX / magnitude,
      y: vectorY / magnitude,
    };
  };

  /**
   * Detect if there's a red signal ahead in the direction of travel
   */
  const detectRedSignalAhead = (): number | null => {
    const polyline = polylineRef.current;
    if (!polyline || polyline.length < 2) return null;

    const direction = getCurrentSegmentDirection();
    const frontOffset = 0.5 * TRAIN_WIDTH;
    const trainFront: Point = {
      x: positionRef.current.x + direction.x * frontOffset,
      y: positionRef.current.y + direction.y * frontOffset,
    };

    for (const signal of signals) {
      // Check if signal is assigned to this train
      if (
        assignedSignals &&
        !assignedSignals.map(String).includes(String(signal.id))
      ) {
        continue;
      }

      const signalVector = {
        x: signal.x - trainFront.x,
        y: signal.y - trainFront.y,
      };

      // Check if signal is ahead (dot product > 0)
      const dotProduct =
        signalVector.x * direction.x + signalVector.y * direction.y;
      if (dotProduct < 0) continue;

      const distanceToSignal = Math.sqrt(
        signalVector.x * signalVector.x + signalVector.y * signalVector.y
      );

      if (distanceToSignal <= detectionDistance && signalStates[signal.id]) {
        return signal.id;
      }
    }

    return null;
  };

  // Main animation loop
  useEffect(() => {
    const animationStep = (timestamp: number): void => {
      if (lastTimestampRef.current === null) {
        lastTimestampRef.current = timestamp;
      }

      const deltaTime = timestamp - (lastTimestampRef.current || timestamp);
      lastTimestampRef.current = timestamp;

      // Check for red signals ahead
      const redSignalId = detectRedSignalAhead();
      if (redSignalId !== null) {
        if (!pausedRef.current) {
          pausedRef.current = true;
          pausedForSignalRef.current = redSignalId;
          setIsPaused(true);
        }
      } else {
        if (pausedRef.current) {
          pausedRef.current = false;
          pausedForSignalRef.current = null;
          setIsPaused(false);
        }
      }

      // Move train if not paused
      if (!pausedRef.current) {
        const distanceToMove = (speed * deltaTime) / 1000;

        if (distanceToMove > 0) {
          let remainingDistance = distanceToMove;
          const polyline = polylineRef.current;

          // Handle end of route
          if (segmentIndexRef.current >= polyline.length - 1) {
            if (loop) {
              // Restart from beginning
              positionRef.current = polyline[0];
              segmentIndexRef.current = 0;
              setRenderTick((tick) => tick + 1);
              animationFrameRef.current = requestAnimationFrame(animationStep);
              return;
            } else {
              // Stop at end
              positionRef.current = polyline[polyline.length - 1];
              setRenderTick((tick) => tick + 1);
              return;
            }
          }

          // Move along segments
          while (
            remainingDistance > 0 &&
            segmentIndexRef.current < polyline.length - 1
          ) {
            const segmentStart = polyline[segmentIndexRef.current];
            const segmentEnd = polyline[segmentIndexRef.current + 1];
            const distanceToSegmentEnd = calculateDistance(
              positionRef.current,
              segmentEnd
            );

            if (remainingDistance >= distanceToSegmentEnd) {
              // Move to next segment
              remainingDistance -= distanceToSegmentEnd;
              positionRef.current = segmentEnd;
              segmentIndexRef.current += 1;
            } else {
              // Move within current segment
              const segmentVector = {
                x: segmentEnd.x - segmentStart.x,
                y: segmentEnd.y - segmentStart.y,
              };
              const segmentLength =
                calculateDistance(segmentStart, segmentEnd) || 1;
              const unitVector = {
                x: segmentVector.x / segmentLength,
                y: segmentVector.y / segmentLength,
              };

              positionRef.current = {
                x: positionRef.current.x + unitVector.x * remainingDistance,
                y: positionRef.current.y + unitVector.y * remainingDistance,
              };
              remainingDistance = 0;
            }
          }
        }
      }

      setRenderTick((tick) => tick + 1);
      animationFrameRef.current = requestAnimationFrame(animationStep);
    };

    animationFrameRef.current = requestAnimationFrame(animationStep);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      animationFrameRef.current = null;
      lastTimestampRef.current = null;
    };
  }, [
    speed,
    JSON.stringify(route),
    JSON.stringify(tracksData),
    JSON.stringify(signals),
    detectionDistance,
    label,
    debug,
    assignedSignals,
    loop,
  ]);

  const currentPosition = positionRef.current;

  return (
    <Group x={currentPosition.x} y={currentPosition.y - TRAIN_HEIGHT / 2}>
      {/* Train body */}
      <Rect
        width={TRAIN_WIDTH}
        height={TRAIN_HEIGHT}
        fill={colour}
        cornerRadius={4}
      />

      {/* Train label */}
      <Text
        text={label}
        fontSize={12}
        fontStyle="bold"
        fill="black"
        width={TRAIN_WIDTH}
        height={TRAIN_HEIGHT}
        align="center"
        verticalAlign="middle"
      />

      {/* Debug information */}
      {debug && (
        <Text
          text={isPaused ? "PAUSED" : "MOVING"}
          fontSize={10}
          fill="white"
          y={-18}
          x={-10}
        />
      )}
    </Group>
  );
};

export default Train;
