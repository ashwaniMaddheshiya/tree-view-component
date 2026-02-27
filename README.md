## Tree View Component

An interactive, drag-and-drop tree view built with **React 19**, **TypeScript**, and **Vite**.

The component supports:
- **Inline editing**: double-click a node label to rename it.
- **Add / remove nodes**: add children anywhere or delete a node (and its subtree).
- **Drag & drop reordering**: reorder nodes across levels using `@dnd-kit/core`.
- **Lazy loading**: nodes can load children asynchronously on first expand.
- **Empty state + root creation**: when the tree is empty, quickly add new root nodes.

The main entry point is the `TreeView` component in `src/components/tree/tree.tsx`, which is wired up in `src/App.tsx` using initial data from `src/data/initialTree.ts`.

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (recommended)
- **npm** (comes with Node)

### Installation

```bash
npm install
```

### Run the dev server

```bash
npm run dev
```

Then open the printed local URL in your browser (typically `http://localhost:5173`).

### Build for production

```bash
npm run build
```

### Preview the production build

```bash
npm run preview
```

### Lint

```bash
npm run lint
```

---

## Using the Tree View Component

### Basic usage

The app already demonstrates usage in `src/App.tsx`:

- Import `TreeView`.
- Provide an array of `TreeNode` items as the `data` prop.

`TreeNode` is defined in `src/components/tree/types.ts`:

- **Required fields**
  - `id: string` – unique identifier for the node.
  - `name: string` – label shown in the UI.
- **Optional fields**
  - `children?: TreeNode[]` – nested children.
  - `isExpanded?: boolean` – whether the node is currently expanded.
  - `isLoading?: boolean` – used to show a loading state while lazy children are fetched.
  - `hasLoaded?: boolean` – marks that children have already been loaded at least once.
  - `isExpandable?: boolean` – shows an expand toggle even when `children` are not yet loaded.

### Initial Data

The example initial tree is in `src/data/initialTree.ts`. You can:
- Adjust the default structure.
- Mark nodes as lazy (set `isExpandable: true` and `hasLoaded: false`) to have them load on first expand.

### Lazy Loading

Lazy loading is handled by `fetchChildren` in `src/services/tree.service.ts`. It:
- Simulates a network delay.
- Creates child nodes with new UUIDs.
- Controls how deep lazy loading is allowed.

You can replace the implementation of `fetchChildren` with a real API call that returns `TreeNode[]`.

---

## Project Structure

- `src/App.tsx` – app shell and example usage of the tree.
- `src/components/tree/tree.tsx` – `TreeView` component (DndContext, root-level behaviors).
- `src/components/tree/treeNode.tsx` – single node rendering, inline editing, actions, and drag handles.
- `src/components/tree/hooks/useTree.ts` – hook that manages tree state, updates, reordering, and lazy loading.
- `src/components/tree/types.ts` – `TreeNode` TypeScript interface.
- `src/data/initialTree.ts` – sample initial tree data.
- `src/services/tree.service.ts` – mock async service for lazy-loaded children.
- `src/index.css` – global and tree-specific styling.

---

## Tech Stack

- **React 19**
- **TypeScript**
- **Vite**
- **@dnd-kit/core** for drag-and-drop
- **uuid** for ID generation

---

## Notes & Customization

- All user-facing copy (labels, messages) is in components and can be customized.
- Confirmations and alerts use the browser’s native dialogs for simplicity (`window.confirm` / `window.alert`).
- Styles are in plain CSS; you can migrate to Tailwind, CSS Modules, or another system if preferred.

---

## License

This project is provided as-is; you can adapt the code for your own applications or components.
