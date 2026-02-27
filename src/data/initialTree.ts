import { TreeNode } from "../components/tree/types";

export const initialTree: TreeNode[] = [
  {
    id: "1",
    name: "Root 1",
    hasLoaded: true,
    isExpanded: true,
    isExpandable: true,
    children: [
      { id: "1-1", name: "Child 1-1" },
      { id: "1-2", name: "Child 1-2" },
    ],
  },
  {
    id: "2",
    name: "Root 2 (lazy)",
    // This node will lazy-load its children the first time it is expanded.
    hasLoaded: false,
    isExpandable: true,
  },
];