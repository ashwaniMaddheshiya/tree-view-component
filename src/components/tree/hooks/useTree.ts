import { useState, useCallback } from "react";
import { TreeNode } from "../types";
import { v4 as uuid } from "uuid";
import { fetchChildren } from "@/services/tree.service";

/**
 * Apply an updater function immutably to every node in tree.
 * The updater decides whether to change a node based on its props (e.g. id).
 */
const updateTree = (
  nodes: TreeNode[],
  updater: (node: TreeNode) => TreeNode
): TreeNode[] =>
  nodes.map((node) => {
    const updatedChildren = node.children
      ? updateTree(node.children, updater)
      : node.children;

    // First apply recursive updates to children, then let the updater
    // decide how to modify this node (including its children).
    return updater({ ...node, children: updatedChildren });
  });

/**
 * Find the index path (array of child indices) to a node by id.
 * example: [1, 3] means tree[1].children[3].
 */
const findPathById = (nodes: TreeNode[], id: string): number[] | null => {
  const dfs = (current: TreeNode[], currentPath: number[]): number[] | null => {
    for (let i = 0; i < current.length; i++) {
      const node = current[i];
      const path = [...currentPath, i];
      if (node.id === id) return path;
      if (node.children?.length) {
        const childPath = dfs(node.children, path);
        if (childPath) return childPath;
      }
    }
    return null;
  };

  return dfs(nodes, []);
};

/**
 * Remove a node at the given index path and return the updated tree plus the removed node.
 */
const removeAtPath = (
  nodes: TreeNode[],
  path: number[]
): {
  nodes: TreeNode[];
  removed: TreeNode | null;
} => {
  if (path.length === 0) {
    return { nodes, removed: null };
  }

  if (path.length === 1) {
    const index = path[0]!;
    const removed = nodes[index] ?? null;
    const next = nodes.slice(0, index).concat(nodes.slice(index + 1));
    return { nodes: next, removed };
  }

  const [head, ...rest] = path;
  let removed: TreeNode | null = null;

  const nextNodes = nodes.map((node, idx) => {
    if (idx !== head) return node;

    const children = node.children ?? [];
    const result = removeAtPath(children, rest);
    removed = result.removed;

    return {
      ...node,
      children: result.nodes,
    };
  });

  return { nodes: nextNodes, removed };
};

/**
 * Insert a node BEFORE the node at the provided index path.
 */
const insertBeforePath = (
  nodes: TreeNode[],
  path: number[],
  toInsert: TreeNode
): TreeNode[] => {
  if (path.length === 0) {
    // insert at root beginning
    return [toInsert, ...nodes];
  }

  if (path.length === 1) {
    const index = path[0]!;
    const next = nodes.slice();
    next.splice(index, 0, toInsert);
    return next;
  }

  const [head, ...rest] = path;

  return nodes.map((node, idx) => {
    if (idx !== head) return node;

    const children = node.children ?? [];
    return {
      ...node,
      children: insertBeforePath(children, rest, toInsert),
    };
  });
};

const containsId = (current: TreeNode[], id: string): boolean =>
  current.some(
    (node) => node.id === id || (node.children && containsId(node.children, id))
  );

/**
 * Check whether `targetId` is strictly inside the subtree rooted at `possibleAncestorId`.
 * Used to prevent dragging a node into its own subtree.
 */
const isDescendant = (
  nodes: TreeNode[],
  targetId: string,
  possibleAncestorId: string
): boolean => {
  const dfs = (
    current: TreeNode[]
  ): { foundTarget: boolean; insideAncestor: boolean } => {
    let foundTarget = false;
    let insideAncestor = false;

    for (const node of current) {
      if (node.id === possibleAncestorId) {
        // Once we reach the ancestor, only search its children for the target.
        const contained = containsId(node.children ?? [], targetId);
        return { foundTarget: contained, insideAncestor: contained };
      }

      if (node.id === targetId) {
        foundTarget = true;
      }

      if (node.children?.length) {
        const result = dfs(node.children);
        if (result.insideAncestor) {
          return result;
        }
        if (result.foundTarget) {
          foundTarget = true;
        }
      }
    }

    return { foundTarget, insideAncestor };
  };

  const { insideAncestor } = dfs(nodes);
  return insideAncestor;
};

export const useTree = (initialData: TreeNode[]) => {
  const [treeData, setTreeData] = useState<TreeNode[]>(initialData);

  const toggleNode = useCallback(
    async (id: string) => {
      let targetNode: TreeNode | undefined;

      const findNode = (nodes: TreeNode[]): TreeNode | undefined => {
        for (const node of nodes) {
          if (node.id === id) return node;
          if (node.children) {
            const found = findNode(node.children);
            if (found) return found;
          }
        }
      };

      targetNode = findNode(treeData);

      if (
        targetNode &&
        targetNode.isExpandable &&
        !targetNode.hasLoaded &&
        !targetNode.children
      ) {
        setTreeData((prev) =>
          updateTree(prev, (node) =>
            node.id === id ? { ...node, isLoading: true } : node
          )
        );

        const children = await fetchChildren(id);

        setTreeData((prev) =>
          updateTree(prev, (node) =>
            node.id === id
              ? {
                  ...node,
                  children,
                  isLoading: false,
                  hasLoaded: true,
                  isExpanded: true,
                }
              : node
          )
        );
      } else {
        setTreeData((prev) =>
          updateTree(prev, (node) =>
            node.id === id ? { ...node, isExpanded: !node.isExpanded } : node
          )
        );
      }
    },
    [treeData]
  );

  /**
   * Add a new root-level node. Used when the tree is empty or when the user
   * wants to add a new top-level entry (like a new folder/file in VS Code).
   */
  const addRootNode = useCallback((name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    setTreeData((prev) => {
      const exists = prev.some((node) => node.name === trimmed);
      if (exists) {
        window.alert("A root node with this name already exists.");
        return prev;
      }

      const newNode: TreeNode = {
        id: uuid(),
        name: trimmed,
      };

      return [...prev, newNode];
    });
  }, []);

  const addNode = useCallback((parentId: string, name: string) => {
    const newNode: TreeNode = {
      id: uuid(),
      name,
    };

    setTreeData((prev) => {
      let hasDuplicate = false;

      const next = updateTree(prev, (node) => {
        if (node.id !== parentId) return node;

        const siblings = node.children || [];
        const alreadyExists = siblings.some((child) => child.name === name);

        if (alreadyExists) {
          hasDuplicate = true;
          return node;
        }

        return {
          ...node,
          children: [...siblings, newNode],
          isExpanded: true,
          hasLoaded: true,
          isExpandable: true,
        };
      });

      if (hasDuplicate) {
        window.alert("A node with this name already exists at this level.");
        return prev;
      }

      return next;
    });
  }, []);

  const removeNode = useCallback((id: string) => {
    const removeRecursively = (nodes: TreeNode[]): TreeNode[] => {
      return nodes
        .filter((node) => node.id !== id)
        .map((node) => ({
          ...node,
          children: node.children
            ? removeRecursively(node.children)
            : undefined,
        }));
    };

    setTreeData((prev) => removeRecursively(prev));
  }, []);

  const updateNode = useCallback((id: string, name: string) => {
    setTreeData((prev) =>
      updateTree(prev, (node) => (node.id === id ? { ...node, name } : node))
    );
  }, []);

  /**
   * Move a node (by id) so it appears before the target node (by id).
   * This supports:
   * - Reordering within the same parent (same level)
   * - Moving nodes across different parents (new parent is the target's parent)
   */
  const moveNodeBefore = useCallback(
    (sourceId: string, targetId: string) => {
      if (sourceId === targetId) return;

      setTreeData((prev) => {
        // Prevent dropping a node into its own subtree.
        if (isDescendant(prev, targetId, sourceId)) {
          return prev;
        }

        const sourcePath = findPathById(prev, sourceId);
        const targetPath = findPathById(prev, targetId);

        if (!sourcePath || !targetPath) {
          return prev;
        }

        const sameParent =
          sourcePath.length === targetPath.length &&
          sourcePath.slice(0, -1).every((idx, i) => idx === targetPath[i]);

        const adjustedTargetPath = [...targetPath];

        if (sameParent) {
          const sourceIndex = sourcePath[sourcePath.length - 1]!;
          const targetIndex = targetPath[targetPath.length - 1]!;

          if (sourceIndex < targetIndex) {
            adjustedTargetPath[adjustedTargetPath.length - 1] = targetIndex - 1;
          }
        }

        const { nodes: withoutSource, removed } = removeAtPath(prev, sourcePath);
        if (!removed) return prev;

        const withInserted = insertBeforePath(
          withoutSource,
          adjustedTargetPath,
          removed
        );
        return withInserted;
      });
    },
    []
  );

  return {
    treeData,
    toggleNode,
    addNode,
    addRootNode,
    removeNode,
    updateNode,
    moveNodeBefore,
  };
};
