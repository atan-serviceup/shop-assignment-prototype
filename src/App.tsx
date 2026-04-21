import { useState } from "react";
import { ShopAssignmentModal } from "./components/ShopAssignmentModal";

function App() {
  const [open, setOpen] = useState(true);

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="text-white px-6 py-3 rounded-lg font-semibold transition-colors"
          style={{ backgroundColor: "#fc6432" }}
        >
          Assign Repair Shop
        </button>
      )}
      {open && <ShopAssignmentModal onClose={() => setOpen(false)} />}
    </div>
  );
}

export default App;
