import { useState } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { TreeNode as TreeNodeType } from "./types";

interface Props {
  node: TreeNodeType;
  level: number;
  toggleNode: (id: string) => void;
  addNode: (parentId: string, name: string) => void;
  removeNode: (id: string) => void;
  updateNode: (id: string, name: string) => void;
}

const TreeNode = ({
  node,
  level,
  toggleNode,
  addNode,
  removeNode,
  updateNode,
}: Props) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChildName, setNewChildName] = useState("");

  const canToggle = (node.children?.length ?? 0) > 0 || node.isExpandable;

  const beginAddChildInline = () => {
    if (!node.isExpanded) {
      toggleNode(node.id);
    }
    setIsAddingChild(true);
    setNewChildName("");
  };

  const handleDelete = () => {
    if (!window.confirm("Delete this node and its subtree?")) return;
    removeNode(node.id);
  };

  const handleSave = () => {
    const trimmed = editValue.trim();
    if (!trimmed) {
      setIsEditing(false);
      return;
    }

    updateNode(node.id, trimmed);
    setIsEditing(false);
  };

  const {
    attributes,
    listeners,
    setNodeRef: setDragRef,
    transform,
    isDragging,
  } = useDraggable({
    id: node.id,
  });

  const { setNodeRef: setDropRef } = useDroppable({
    id: node.id,
  });

  const setRefs = (el: HTMLDivElement | null) => {
    setDragRef(el);
    setDropRef(el);
  };

  const draggingStyle =
    transform && !isEditing
      ? {
          transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
          opacity: 0.8,
        }
      : undefined;

  return (
    <div className="tree-node">
      <div
        className="tree-node-row"
        ref={setRefs}
        style={
          draggingStyle
            ? { paddingLeft: `${level * 20}px`, ...draggingStyle }
            : { paddingLeft: `${level * 20}px` }
        }
      >
        {canToggle && (
          <span
            className="tree-node-toggle"
            onClick={() => toggleNode(node.id)}
          >
            {node.isExpanded ? "▼" : "▶"}
          </span>
        )}

        {isEditing ? (
          <input
            value={editValue}
            autoFocus
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSave}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSave();
              if (e.key === "Escape") {
                setEditValue(node.name);
                setIsEditing(false);
              }
            }}
          />
        ) : (
          <span
            className={`tree-node-label${isDragging ? " tree-node-label--dragging" : ""}`}
            onDoubleClick={() => {
              setEditValue(node.name);
              setIsEditing(true);
            }}
            {...listeners}
            {...attributes}
          >
            {node.name}
          </span>
        )}

        <button
          className="tree-node-action"
          onClick={beginAddChildInline}
          title="Add child"
        >
          +
        </button>
        <button
          className="tree-node-action tree-node-action--danger"
          onClick={handleDelete}
          title="Delete node"
        >
          🗑
        </button>
      </div>

      {node.isLoading && (
        <div className="tree-node-loading" style={{ paddingLeft: `${(level + 1) * 20}px` }}>
          Loading...
        </div>
      )}

      {node.isExpanded &&
        node.children?.map((child) => (
          <TreeNode
            key={child.id}
            node={child}
            level={level + 1}
            toggleNode={toggleNode}
            addNode={addNode}
            removeNode={removeNode}
            updateNode={updateNode}
          />
        ))}

      {isAddingChild && (
        <div
          className="tree-node-row"
          style={{ paddingLeft: `${(level + 1) * 20}px` }}
        >
          <span className="tree-node-toggle-placeholder" />
          <input
            autoFocus
            value={newChildName}
            onChange={(e) => setNewChildName(e.target.value)}
            onBlur={() => {
              const trimmed = newChildName.trim();
              setIsAddingChild(false);
              setNewChildName("");
              if (trimmed) {
                addNode(node.id, trimmed);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
              if (e.key === "Escape") {
                setIsAddingChild(false);
                setNewChildName("");
              }
            }}
          />
        </div>
      )}
    </div>
  );
};

export default TreeNode;
