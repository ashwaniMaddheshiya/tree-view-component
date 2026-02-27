import { TreeView } from "./components/tree/tree";
import { initialTree } from "./data/initialTree";

function App() {
  return (
    <div className="app-shell">
      <h1 className="app-title">Tree View</h1>
      <p className="app-subtitle">
        Double-click to rename, drag to reorder, click arrows to expand and lazy load.
      </p>
      <TreeView data={initialTree} />
    </div>
  );
}

export default App;