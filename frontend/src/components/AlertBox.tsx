// AlertBox.tsx
import { useState, useEffect } from "react";
import { alerts } from "../data/alerts";
import AlertCard from "./AlertCard";

interface AlertBoxProps {
  onAcceptAlert: (train_id: number, action: string) => void;
}

const AlertBox: React.FC<AlertBoxProps> = ({ onAcceptAlert }) => {
  // State to control visibility of alerts
  const [showAlerts, setShowAlerts] = useState(false);

  // Use useEffect to set a timer when the component mounts
  useEffect(() => {
    // Set a timeout to change the state after 3000 milliseconds (3 seconds)
    const timer = setTimeout(() => {
      setShowAlerts(true);
    }, 1500);

    // Cleanup function to clear the timer if the component unmounts
    return () => clearTimeout(timer);
  }, []); // The empty dependency array ensures this effect runs only once

  return (
    <div className="md:w-1/4 bg-gray-800 p-4 rounded-xl shadow-lg border border-gray-700 flex flex-col h-full">
      <h2 className="text-xl font-semibold text-teal-300 mb-2">Alerts</h2>

      <div className="flex-grow overflow-y-auto pr-2 custom-scrollbar">
        <div className="flex flex-col gap-2">
          {/* Render alerts only when showAlerts is true */}
          {showAlerts && alerts.length > 0 ? (
            alerts.map((alert, index) => (
              <AlertCard
                key={index}
                title={alert.title}
                message={alert.message}
                trainId={alert.trainId}
                onAccept={() => onAcceptAlert(alert.train_id, alert.action)}
                onDismiss={() => console.log("Dismissed")}
              />
            ))
          ) : (
            // Display a loading or placeholder message before the alerts appear
            <p className="text-gray-400 text-sm">
              {showAlerts ? "No alerts currently" : "Loading alerts..."}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AlertBox;
