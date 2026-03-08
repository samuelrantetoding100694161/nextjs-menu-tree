"use client";

import { useEffect, useState } from "react";
import { Menu } from "@/types/menu";
import { getMenus } from "@/services/menuApi";

import MenuTree from "@/components/menu/MenuTree";
import MenuPanel from "@/components/menu/MenuPanel";
import MenuSearch from "@/components/menu/MenuSearch";

import { buildMenuTree } from "@/utils/buildMenuTree";

export default function Page() {
  const [menus, setMenus] = useState<Menu[]>([]);
  const [menusFlat, setMenusFlat] = useState<Menu[]>([]);
  const [selected, setSelected] = useState<Menu>();
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("menu");

  const [expandSignal, setExpandSignal] = useState(0);
  const [expand, setExpand] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const tabs = [
    { id: "systems", label: "Systems" },
    { id: "systemsCode", label: "Systems Code" },
    { id: "property", label: "Property" },
    { id: "menu", label: "Menus" },
    { id: "api", label: "API List" },
  ];

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    try {
      setLoading(true);
      const data = await getMenus();
      setMenusFlat(data);
      const tree = buildMenuTree(data);
      setMenus(tree);
      if (selected) {
        const exists = data.find((m: Menu) => m.id === selected.id);
        if (!exists) setSelected(undefined);
      }
    } catch (err) {
      console.error(err);
      alert("Failed to load menus");
    } finally {
      setLoading(false);
    }
  };

  const expandAll = () => {
    setExpand(true);
    setExpandSignal((v) => v + 1);
  };

  const collapseAll = () => {
    setExpand(false);
    setExpandSignal((v) => v + 1);
  };

  const filteredMenus = menus.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-gray-100 p-4 gap-4">
      {/* MOBILE MENU BUTTON */}
      <div className="lg:hidden">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="px-4 py-2 bg-blue-800 text-white rounded-md"
        >
          ☰ Menu
        </button>
      </div>

      {/* SIDEBAR */}
      <div
        className={`bg-blue-800 rounded-xl p-4
          lg:w-1/5
          ${sidebarOpen ? "block" : "hidden"}
          lg:block`}
      >
        <h2 className="font-semibold mb-4 text-white">
          Solusi Teknologi Kreatif
        </h2>

        <div className="space-y-3">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`p-2 rounded w-full text-left transition
                ${
                  activeTab === tab.id
                    ? "bg-white text-black font-semibold"
                    : "bg-blue-500 text-white hover:bg-blue-300"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* MAIN CONTENT */}
      {activeTab === "menu" ? (
        <div className="flex flex-col lg:flex-row flex-1 bg-white rounded-xl shadow overflow-hidden">
          {/* MENU TREE */}
          <div className="lg:w-2/5 p-4 overflow-auto">
            <h1 className="text-4xl font-semibold mb-3">Menus</h1>
            <h2 className="text-lg font-semibold mb-3">Menu</h2>

            <div className="flex gap-2 mb-3">
              <button
                onClick={expandAll}
                className="px-3 py-1 bg-neutral-950 text-white rounded-full"
              >
                Expand All
              </button>
              <button
                onClick={collapseAll}
                className="px-4 py-1.5 bg-white text-black border border-black rounded-full hover:bg-gray-100 transition"
              >
                Collapse All
              </button>
            </div>

            <MenuSearch value={search} onChange={setSearch} />

            {loading ? (
              <div>Loading menus...</div>
            ) : (
              <MenuTree
                menus={filteredMenus}
                menusFlat={menusFlat}
                setMenus={setMenus}
                setMenusFlat={setMenusFlat}
                onSelect={(menu) => {
                  setSelected({ ...menu });
                  setSidebarOpen(true);
                }}
                refresh={loadMenus}
                expandSignal={expandSignal}
                expand={expand}
              />
            )}

            {/* MOBILE: show MenuPanel below MenuTree */}
            {selected && (
              <div className="lg:hidden mt-4">
                <MenuPanel menu={selected} menus={menus} refresh={loadMenus} />
              </div>
            )}
          </div>

          {/* DESKTOP: show MenuPanel on the right */}
          {selected && (
            <div className="hidden lg:flex flex-1 p-4 overflow-auto">
              <MenuPanel menu={selected} menus={menus} refresh={loadMenus} />
            </div>
          )}
        </div>
      ) : (
        <div className="flex flex-1 bg-white rounded-xl shadow p-6">
          {/* Placeholder for other tabs */}
        </div>
      )}
    </div>
  );
}
