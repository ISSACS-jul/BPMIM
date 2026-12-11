import {
  MathList,
  MathNode,
  CursorPathSegment,
  MathCursor,
  getNodeSlot,
  setNodeSlot,
  getNodeSlotNames,
} from "./typesAndSlots";

export function getListAtPath(root: MathList, path: CursorPathSegment[]): MathList | null {
  let current: MathList = root;
  for (const seg of path) {
    const node = current.find((n) => n.id === seg.nodeId);
    if (!node) return null;
    const child = getNodeSlot(node, seg.slot);
    if (!child) return null;
    current = child;
  }
  return current;
}

export function updateListAtPath(
  root: MathList,
  path: CursorPathSegment[],
  updater: (list: MathList) => MathList
): MathList {
  if (path.length === 0) return updater(root);
  const [head, ...rest] = path;
  return root.map((n) => {
    if (n.id !== head.nodeId) return n;
    const child = getNodeSlot(n, head.slot);
    if (!child) return n;
    return setNodeSlot(n, head.slot, updateListAtPath(child, rest, updater));
  });
}

export function insertNodesAtCursor(
  root: MathList,
  cursor: MathCursor,
  newNodes: MathNode[],
  focusInside?: { nodeId: string; slot: string }
): { root: MathList; cursor: MathCursor } {
  const nextRoot = updateListAtPath(root, cursor.path, (list) => {
    const copy = [...list];
    copy.splice(cursor.index, 0, ...newNodes);
    return copy;
  });

  if (focusInside) {
    return {
      root: nextRoot,
      cursor: {
        path: [...cursor.path, focusInside],
        index: 0,
      },
    };
  }

  return {
    root: nextRoot,
    cursor: {
      path: cursor.path,
      index: cursor.index + newNodes.length,
    },
  };
}

export function deleteBeforeCursor(
  root: MathList,
  cursor: MathCursor
): { root: MathList; cursor: MathCursor } {
  if (cursor.index > 0) {
    const nextRoot = updateListAtPath(root, cursor.path, (list) => {
      const copy = [...list];
      copy.splice(cursor.index - 1, 1);
      return copy;
    });
    return {
      root: nextRoot,
      cursor: { path: cursor.path, index: cursor.index - 1 },
    };
  }

  if (cursor.path.length > 0) {
    const parentPath = cursor.path.slice(0, -1);
    const seg = cursor.path[cursor.path.length - 1];
    const parentList = getListAtPath(root, parentPath) || root;
    const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
    if (nodeIdx === -1) return { root, cursor };

    const node = parentList[nodeIdx];
    const slots = getNodeSlotNames(node);
    const allEmpty = slots.every((s) => (getNodeSlot(node, s)?.length || 0) === 0);

    if (allEmpty) {
      const nextRoot = updateListAtPath(root, parentPath, (list) =>
        list.filter((n) => n.id !== seg.nodeId)
      );
      return {
        root: nextRoot,
        cursor: { path: parentPath, index: nodeIdx },
      };
    }

    return {
      root,
      cursor: { path: parentPath, index: nodeIdx },
    };
  }

  return { root, cursor };
}

export function moveCursor(
  root: MathList,
  cursor: MathCursor,
  direction: -1 | 1
): MathCursor {
  const list = getListAtPath(root, cursor.path);
  if (!list) return { path: [], index: 0 };

  if (direction === 1) {
    if (cursor.index < list.length) {
      const nextNode = list[cursor.index];
      const slots = getNodeSlotNames(nextNode);
      if (slots.length > 0) {
        return {
          path: [...cursor.path, { nodeId: nextNode.id, slot: slots[0] }],
          index: 0,
        };
      }
      return { path: cursor.path, index: cursor.index + 1 };
    }
    if (cursor.path.length > 0) {
      const parentPath = cursor.path.slice(0, -1);
      const seg = cursor.path[cursor.path.length - 1];
      const parentList = getListAtPath(root, parentPath) || root;
      const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
      if (nodeIdx !== -1) {
        const node = parentList[nodeIdx];
        const slots = getNodeSlotNames(node);
        const slotIdx = slots.indexOf(seg.slot);
        if (slotIdx !== -1 && slotIdx + 1 < slots.length) {
          return {
            path: [...parentPath, { nodeId: node.id, slot: slots[slotIdx + 1] }],
            index: 0,
          };
        }
        return { path: parentPath, index: nodeIdx + 1 };
      }
    }
    return cursor;
  } else {
    if (cursor.index > 0) {
      const prevNode = list[cursor.index - 1];
      const slots = getNodeSlotNames(prevNode);
      if (slots.length > 0) {
        const lastSlot = slots[slots.length - 1];
        const slotList = getNodeSlot(prevNode, lastSlot) || [];
        return {
          path: [...cursor.path, { nodeId: prevNode.id, slot: lastSlot }],
          index: slotList.length,
        };
      }
      return { path: cursor.path, index: cursor.index - 1 };
    }
    if (cursor.path.length > 0) {
      const parentPath = cursor.path.slice(0, -1);
      const seg = cursor.path[cursor.path.length - 1];
      const parentList = getListAtPath(root, parentPath) || root;
      const nodeIdx = parentList.findIndex((n) => n.id === seg.nodeId);
      if (nodeIdx !== -1) {
        const node = parentList[nodeIdx];
        const slots = getNodeSlotNames(node);
        const slotIdx = slots.indexOf(seg.slot);
        if (slotIdx > 0) {
          const prevSlot = slots[slotIdx - 1];
          const slotList = getNodeSlot(node, prevSlot) || [];
          return {
            path: [...parentPath, { nodeId: node.id, slot: prevSlot }],
            index: slotList.length,
          };
        }
        return { path: parentPath, index: nodeIdx };
      }
    }
    return cursor;
  }
}
