"use client";

import { useState, useEffect } from "react";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Menu } from "@/types/menu";
import { createMenu, deleteMenu } from "@/services/menuApi";

interface Props {
  menus: Menu[];
  menusFlat: Menu[];
  setMenus: (menus: Menu[]) => void;
  setMenusFlat: (menus: Menu[]) => void;
  onSelect: (menu: Menu) => void;
  refresh: () => void;
  expandSignal: number;
  expand: boolean;
}

function SortableItem({
  menu,
  menusFlat,
  onSelect,
  refresh,
  expandSignal,
  expand,
}: {
  menu: Menu;
  menusFlat: Menu[];
  onSelect: (menu: Menu) => void;
  refresh: () => void;
  expandSignal: number;
  expand: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: menu.id });
  const style = { transform: CSS.Transform.toString(transform), transition };
  const [open, setOpen] = useState(true);

  useEffect(() => setOpen(expand), [expandSignal]);

  const addChild = async () => {
    const name = prompt("Enter child menu name");
    if (!name) return;

    await createMenu({
      name,
      parentId: menu.id,
    });

    refresh();
  };

  const remove = async () => {
    const ok = confirm(`Delete "${menu.name}" ?`);
    if (!ok) return;
    await deleteMenu(menu.id);
    refresh();
  };

  return (
    <li ref={setNodeRef} style={style}>
      <div className="flex items-center justify-between p-2 hover:bg-gray-200 rounded">
        <div className="flex items-center gap-2">
          <span
            {...listeners}
            {...attributes}
            className="cursor-grab text-gray-400"
          >
            ☰
          </span>

          {menu.children && menu.children.length > 0 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpen(!open);
              }}
              className="text-gray-500"
            >
              {open ? "▾" : "▸"}
            </button>
          )}

          <span onClick={() => onSelect(menu)} className="cursor-pointer">
            {menu.name}
          </span>
        </div>

        <div className="flex gap-2">
          {/* Add child button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              addChild();
            }}
            className="w-5 h-5 flex items-center justify-center rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
            title="Add Child Menu"
          >
            +
          </button>

          {/* Delete button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              remove();
            }}
            className="text-red-500"
            title="Delete Menu"
          >
            🗑
          </button>
        </div>
      </div>

      {open && menu.children && menu.children.length > 0 && (
        <ul className="ml-5 border-l pl-3">
          {menu.children.map((child) => (
            <SortableItem
              key={child.id}
              menu={child}
              menusFlat={menusFlat}
              onSelect={onSelect}
              refresh={refresh}
              expandSignal={expandSignal}
              expand={expand}
            />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function MenuTree({
  menus,
  menusFlat,
  setMenus,
  setMenusFlat,
  onSelect,
  refresh,
  expandSignal,
  expand,
}: Props) {
  const handleDragEnd = (event: any) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = menus.findIndex((m) => m.id === active.id);
    const newIndex = menus.findIndex((m) => m.id === over.id);
    setMenus(arrayMove(menus, oldIndex, newIndex));
  };

  const addRootMenu = async () => {
    const name = prompt("Enter root menu name");
    if (!name) return;

    await createMenu({
      name,
      parentId: null,
    });

    refresh();
  };

  if (!menus || menus.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 border border-dashed rounded">
        <button
          onClick={addRootMenu}
          className="w-12 h-12 flex items-center justify-center rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
          title="Add Root Menu"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext
        items={menus.map((m) => m.id)}
        strategy={verticalListSortingStrategy}
      >
        <ul className="space-y-1">
          <li className="mb-2">
            <button
              onClick={addRootMenu}
              className="w-8 h-8 flex items-center justify-center rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition"
              title="Add Root Menu"
            >
              +
            </button>
          </li>

          {menus.map((menu) => (
            <SortableItem
              key={menu.id}
              menu={menu}
              menusFlat={menusFlat}
              onSelect={onSelect}
              refresh={refresh}
              expandSignal={expandSignal}
              expand={expand}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  );
}
