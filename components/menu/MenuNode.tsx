"use client";

import { useState, useEffect } from "react";
import { Menu } from "@/types/menu";
import { ChevronDown, ChevronRight } from "lucide-react";

interface Props {
  menu: Menu;
  onSelect: (menu: Menu) => void;
  expandSignal: number;
  expand: boolean;
}

export default function MenuNode({
  menu,
  onSelect,
  expandSignal,
  expand,
}: Props) {
  const [open, setOpen] = useState(true);

  useEffect(() => {
    setOpen(expand);
  }, [expandSignal]);

  return (
    <div className="ml-3">
      <div
        className="flex items-center gap-2 cursor-pointer hover:bg-gray-100 rounded p-1"
        onClick={() => onSelect(menu)}
      >
        {menu.children?.length ? (
          open ? (
            <ChevronDown
              size={16}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(false);
              }}
            />
          ) : (
            <ChevronRight
              size={16}
              onClick={(e) => {
                e.stopPropagation();
                setOpen(true);
              }}
            />
          )
        ) : (
          <div className="w-4" />
        )}

        {menu.name}
      </div>

      {open &&
        menu.children?.map((child) => (
          <MenuNode
            key={child.id}
            menu={child}
            onSelect={onSelect}
            expandSignal={expandSignal}
            expand={expand}
          />
        ))}
    </div>
  );
}
