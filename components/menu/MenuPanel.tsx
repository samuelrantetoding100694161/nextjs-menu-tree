"use client";

import { useState, useEffect } from "react";
import { Menu } from "@/types/menu";
import { updateMenu, moveMenu } from "@/services/menuApi";

interface Props {
  menu?: Menu;
  menus: Menu[];
  refresh: () => void;
}

export default function MenuPanel({ menu, menus, refresh }: Props) {
  const [menuId, setMenuId] = useState("");
  const [name, setName] = useState("");
  const [parentId, setParentId] = useState<string | "">("");
  const [depth, setDepth] = useState(0);

  const flattenMenus = (menus: Menu[]): Menu[] => {
    const result: Menu[] = [];
    const traverse = (ms: Menu[]) => {
      ms.forEach((m) => {
        result.push(m);
        if (m.children) traverse(m.children);
      });
    };
    traverse(menus);
    return result;
  };

  const allMenus = flattenMenus(menus);

  useEffect(() => {
    setMenuId(menu?.id || "");
    setName(menu?.name || "");
    setParentId(menu?.parentId ?? "");
    setDepth(menu?.depth ?? 0);
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    if (!parentId) {
      setDepth(0);
    } else {
      const parent = allMenus.find((m) => m.id === parentId);
      setDepth(parent ? parent.depth + 1 : 0);
    }
  }, [parentId, menu, allMenus]);

  const save = async () => {
    if (!menu) return;

    try {
      await updateMenu(menu.id, { name });

      if ((menu.parentId ?? "") !== parentId) {
        await moveMenu(menu.id, parentId || null);
      }

      await refresh();
      alert("Menu updated");
    } catch (err) {
      console.error(err);
      alert("Failed to update menu");
    }
  };

  if (!menu) return <div className="p-6 text-gray-500">Select a menu item</div>;

  return (
    <div className="p-6 space-y-4 max-w-md">
      <div>
        <label className="text-sm">Menu ID</label>
        <input
          className="border rounded w-full p-2 bg-gray-100"
          value={menuId}
          disabled
        />
      </div>

      <div>
        <label className="text-sm">Depth</label>
        <input
          className="border rounded w-full p-2 bg-gray-100"
          value={depth}
          disabled
        />
      </div>

      <div>
        <label className="text-sm">Parent Menu</label>
        <select
          className="border rounded w-full p-2 bg-gray-100"
          value={parentId}
          onChange={(e) => setParentId(e.target.value)}
        >
          {/* Empty value represents root */}
          <option value=""></option>
          {allMenus
            .filter((m) => m.id !== menu.id)
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
        </select>
      </div>

      <div>
        <label className="text-sm">Name</label>
        <input
          className="border rounded w-full p-2 bg-gray-100"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <button
        onClick={save}
        className="bg-blue-800 text-white px-6 py-2 rounded-full"
      >
        Save
      </button>
    </div>
  );
}
