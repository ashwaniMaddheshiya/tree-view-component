import { useState } from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import { useTree } from "./hooks/useTree";
import { TreeNode as TreeNodeType } from "./types";
import TreeNode from "./treeNode";

interface Props {
  data: TreeNodeType[];
}

export const TreeView = ({ data }: Props) => {
  const {
    treeData,
    toggleNode,
    addNode,
    addRootNode,
    removeNode,
    updateNode,
    moveNodeBefore,
  } = useTree(data);

  const [isAddingRoot, setIsAddingRoot] = useState(false);
  const [newRootName, setNewRootName] = useState("");

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    if (active.id === over.id) return;
    moveNodeBefore(String(active.id), String(over.id));
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="tree-container">
        {treeData.length === 0 ? (
          <>
            {isAddingRoot ? (
              <div className="tree-node-row" style={{ paddingLeft: "4px" }}>
                <span className="tree-node-toggle-placeholder" />
                <input
                  autoFocus
                  value={newRootName}
                  onChange={(e) => setNewRootName(e.target.value)}
                  onBlur={() => {
                    const trimmed = newRootName.trim();
                    setIsAddingRoot(false);
                    setNewRootName("");
                    if (trimmed) {
                      addRootNode(trimmed);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.currentTarget.blur();
                    }
                    if (e.key === "Escape") {
                      setIsAddingRoot(false);
                      setNewRootName("");
                    }
                  }}
                />
              </div>
            ) : (
              <div className="tree-node-row" style={{ paddingLeft: "4px" }}>
                <span className="tree-node-toggle-placeholder" />
                <button
                  className="tree-node-action"
                  onClick={() => setIsAddingRoot(true)}
                  title="Add root node"
                >
                  +
                </button>
                <span className="tree-node-empty-label">
                  No items. Click + to add a root node.
                </span>
              </div>
            )}
          </>
        ) : (
          treeData.map((node) => (
            <TreeNode
              key={node.id}
              node={node}
              level={0}
              toggleNode={toggleNode}
              addNode={addNode}
              removeNode={removeNode}
              updateNode={updateNode}
            />
          ))
        )}
      </div>
    </DndContext>
  );
};

export default TreeView;
