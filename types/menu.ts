export interface Menu {
  id: string;
  name: string;
  parentId?: string;
  depth: number;
  order: number;
  children?: Menu[];
}
