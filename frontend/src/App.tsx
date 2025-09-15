// App.tsx
import { useState } from "react";
import Header from "./components/Header";
import Map from "./components/Map";
import InfoBoxes from "./components/InfoBoxes";
import AlertBox from "./components/AlertBox";
import TrainAnimation from "./components/TrainAnimation";
import {
  trains as initialTrains,
  trainRoutes,
  signals,
} from "./data/traindata";

// Train state shape
interface TrainState {
  id: number;
  x: number;
  y: number;
  label: string;
  colour: string;
  speed: number;
  route: string[];
  paused?: boolean;
}

type SignalStates = Record<number, boolean>;

function App() {
  const [trains, setTrains] = useState<TrainState[]>(initialTrains);

  // init signal states (all green = false)
  const [signalStates, setSignalStates] = useState<SignalStates>(
    Object.fromEntries(signals.map((s) => [s.id, false]))
  );

  // You need to pass setSignalStates to handleAlertBox.
  // This is a common pattern when a function needs to update multiple state variables.
  function handleAlertBox(train_id: number, action: string) {
    setTrains((prev) =>
      prev.map((t) => {
        // If the action is 'stop_train' and the train ID is 2,
        // we'll apply a halt and also change the signal.
        if (t.id === 2 && action === "stop_train") {
          // This sets the signal with ID 2 to red (true)
          setSignalStates((prevSignalStates) => ({
            ...prevSignalStates,
            2: true,
          }));
          setTimeout(() => {
            setSignalStates((prevState) => ({
              ...prevState,
              [2]: false,
            }));
          }, 5000);

          // This updates the train's state to be paused and have a speed of 0.
          // return { ...t, paused: true, speed: 0 };
        }

        // Handle other actions as before.
        if (t.id !== train_id) return t;

        switch (action) {
          case "resume_train": {
            const original = initialTrains.find((tr) => tr.id === t.id);
            return {
              ...t,
              paused: false,
              speed: original?.speed ?? 100,
            };
          }
          case "slow_down":
            return { ...t, speed: Math.max(20, t.speed - 50) };
          case "speed_up":
            return { ...t, speed: t.speed + 50 };
          case "reroute":
            return { ...t, route: ["T1", "T3", "T5"] };
          default:
            return t;
        }
      })
    );
  }

  return (
    <div className="flex flex-col space-y-3 bg-black p-4 h-full w-full">
      <Header section="Western" controller="Admin 101" status="Operational" />

      <div className="flex flex-row justify-between space-x-3 h-[80vh]">
        <div className="bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700 w-full md:w-3/4">
          <h2 className="text-xl font-semibold mb-4 text-teal-300">
            Live Train Map
          </h2>
          <div className="bg-gray-700 rounded-lg h-96 flex">
            <div className="flex-1">
              {/* Pass all the props down to TrainAnimation */}

              <div className="flex flex-row justify-between space-x-3 h-[80vh]">
                <TrainAnimation
                  trains={trains}
                  setTrains={setTrains}
                  signalStates={signalStates}
                  setSignalStates={setSignalStates}
                  trainRoutes={trainRoutes}
                />
              </div>
            </div>
          </div>

          {/* Use AlertBox here and pass the new function */}
        </div>
        <AlertBox onAcceptAlert={handleAlertBox} />
      </div>

      <InfoBoxes />
    </div>
  );
}

export default App;
