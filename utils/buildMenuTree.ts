import { Menu } from "@/types/menu";

export function buildMenuTree(menus: Menu[]): Menu[] {
  const map: Record<string, Menu> = {};
  const roots: Menu[] = [];

  menus.forEach((menu) => {
    map[menu.id] = { ...menu, children: [] };
  });

  menus.forEach((menu) => {
    if (menu.parentId) {
      map[menu.parentId]?.children?.push(map[menu.id]);
    } else {
      roots.push(map[menu.id]);
    }
  });

  return roots;
}
