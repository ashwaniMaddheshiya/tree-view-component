import { TreeNode } from "../components/tree/types";
import { v4 as uuid } from "uuid";

// Using a simple in-memory depth map so we can limit how deep lazy loading goes.
// This avoids infinite nesting while still demonstrating nested lazy loading.
const depthById = new Map<string, number>();
const MAX_LAZY_DEPTH = 3;

export const fetchChildren = async (parentId: string): Promise<TreeNode[]> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const parentDepth = depthById.get(parentId) ?? 0;
      depthById.set(parentId, parentDepth);

      const nextDepth = parentDepth + 1;
      const allowFurtherLazy = nextDepth < MAX_LAZY_DEPTH;

      const makeChild = (name: string): TreeNode => {
        const id = uuid();
        depthById.set(id, nextDepth);

        if (allowFurtherLazy) {
          return {
            id,
            name,
            isExpandable: true,
            hasLoaded: false,
          };
        }

        // Leaf node (no further lazy loading).
        return { id, name };
      };

      resolve([
        makeChild("Lazy Child 1"),
        makeChild("Lazy Child 2"),
      ]);
    }, 1000);
  });
};
