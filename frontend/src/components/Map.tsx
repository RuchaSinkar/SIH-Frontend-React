// Map.tsx
import TrainAnimation from "./TrainAnimation";

// Define the props that Map will receive and pass to TrainAnimation
interface MapProps {
  signalStates: Record<number, boolean>;
  setSignalStates: React.Dispatch<
    React.SetStateAction<Record<number, boolean>>
  >;
  trains: any[];
  setTrains: React.Dispatch<React.SetStateAction<any[]>>;
  trainRoutes: { [trainId: number]: string[] };
}

// Update the Map component to accept the props
const Map: React.FC<MapProps> = ({
  signalStates,
  setSignalStates,
  trains,
  setTrains,
  trainRoutes,
}) => {
  return (
    <div className="bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700 w-full md:w-3/4">
      <h2 className="text-xl font-semibold mb-4 text-teal-300">
        Live Train Map
      </h2>
      <div className="bg-gray-700 rounded-lg h-96 flex">
        <div className="flex-1">
          {/* Pass all the props down to TrainAnimation */}
          <TrainAnimation
            signalStates={signalStates}
            setSignalStates={setSignalStates}
            trains={trains}
            setTrains={setTrains}
            trainRoutes={trainRoutes}
          />
        </div>
      </div>
    </div>
  );
};

export default Map;
