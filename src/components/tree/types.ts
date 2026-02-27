export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  /**
   * UI state flags
   */
  isExpanded?: boolean;
  isLoading?: boolean;
  /**
   * Whether this node's children have been loaded at least once.
   * Used for lazy loading.
   */
  hasLoaded?: boolean;
  /**
   * Whether this node can be expanded (like a folder in VS Code).
   * When true, a toggle is shown even before children are loaded.
   */
  isExpandable?: boolean;
}