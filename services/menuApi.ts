import axios from "axios";

const API = process.env.NEXT_PUBLIC_API_URL + "/api/menus";

export const getMenus = async () => {
  const res = await axios.get(API);
  return res.data;
};

export const createMenu = async (data: any) => {
  return axios.post(API, data);
};

export const updateMenu = async (id: string, data: any) => {
  return axios.put(`${API}/${id}`, data);
};

export const deleteMenu = async (id: string) => {
  return axios.delete(`${API}/${id}`);
};

export const moveMenu = async (id: string, newParentId: string | null) => {
  const res = await axios.patch(`${API}/${id}/move`, {
    newParentId,
  });
  return res.data;
};
