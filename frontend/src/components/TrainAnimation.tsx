// src/components/TrainAnimation.tsx
import { Stage, Layer, Line } from "react-konva";
import Platform from "./platform";
import Signal from "./Signal";
import Train from "./Train";
import { tracksData, platforms, signals, trainRoutes } from "../data/traindata";

type SignalStates = Record<number, boolean>;

interface TrainAnimationProps {
  signalStates: SignalStates;
  setSignalStates: React.Dispatch<React.SetStateAction<SignalStates>>;
  trains: any[];
  setTrains: React.Dispatch<React.SetStateAction<any[]>>;
  trainRoutes: { [trainId: number]: string[] };
}

export default function TrainAnimation({
  signalStates,
  setSignalStates,
  trains,
  setTrains,
  trainRoutes, // ✅ include this
}: TrainAnimationProps) {
  /**
   * Toggle signal state and auto-revert after 5 seconds
   */
  const toggleSignal = (id: number): void => {
    setSignalStates((prev) => {
      const newState = !prev[id];

      // Auto-revert signal to green after 5 seconds if set to red
      if (newState) {
        setTimeout(() => {
          setSignalStates((prevState) => ({
            ...prevState,
            [id]: false,
          }));
        }, 5000);
      }
      console.log("trainRoutes:", trainRoutes);
      console.log(
        "train IDs:",
        trains.map((t) => t.id)
      );

      return {
        ...prev,
        [id]: newState,
      };
    });
  };

  return (
    <Stage width={1080} height={384}>
      <Layer>
        {/* Tracks */}
        {tracksData.map((track, index) => (
          <Line
            key={`track-${track.id || index}`}
            points={track.points}
            stroke="grey"
            strokeWidth={6}
            lineCap="round"
          />
        ))}

        {/* Platforms */}
        {platforms.map((platform) => (
          <Platform
            key={platform.id}
            x={platform.x}
            y={platform.y}
            label={platform.label}
            colour={platform.colour}
          />
        ))}

        {/* Signals */}
        {signals.map((signal) => (
          <Signal
            key={signal.id}
            x={signal.x}
            y={signal.y}
            active={signalStates[signal.id]}
            toggle={() => toggleSignal(signal.id)}
          />
        ))}

        {/* Trains */}
        {trains.map((train) => (
          <Train
            key={train.id}
            x={train.x}
            y={train.y}
            label={train.label}
            colour={train.colour}
            signals={signals}
            signalStates={signalStates}
            assignedSignals={signals.map((s) => s.id)}
            route={train.route} // ✅ use the train’s own route
            tracksData={tracksData}
            speed={train.speed ?? 100}
            detectionDistance={40}
            debug={false}
            loop={true}
          />
        ))}
      </Layer>
    </Stage>
  );
}
