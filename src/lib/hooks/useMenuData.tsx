import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useSetAtom } from "jotai";
import { menuState, MenuSet } from "@/store/menu";
import { request } from "@/lib/api";
import { GET_MENU } from "@/lib/querykeys";
import type { BaseResponse } from "@/types/baseRespones";
import type { MenuType } from "@/types/menu";
import { buildMenuTree } from "@/lib/utils/buildMenuTree";
import { readAccessToken } from "@/lib/functions/authFunctions";
import { menuListDummy } from "../data/menuListDummy";

/**
 * 백엔드 SyaMenu 응답 타입
 */
interface SyaMenuResponse {
  menu_cd: string;
  menu_nm: string;
  up_menu_cd: string | null;
  use_yn: string;
  icon: string | null;
  url: string | null;
  sort: number;
}

/**
 * 백엔드 응답을 프론트엔드 MenuType으로 변환
 */
const transformMenuData = (data: SyaMenuResponse[]): MenuType[] => {
  // depth 계산을 위한 맵 생성
  const menuMap = new Map<string, SyaMenuResponse>();
  data.forEach((item) => menuMap.set(item.menu_cd, item));

  const calculateDepth = (menuCd: string, visited = new Set<string>()): number => {
    if (visited.has(menuCd)) return 1; // 순환 방지
    visited.add(menuCd);

    const menu = menuMap.get(menuCd);
    if (!menu || !menu.up_menu_cd || menu.up_menu_cd === "0") {
      return 1;
    }
    return 1 + calculateDepth(menu.up_menu_cd, visited);
  };

  return data.map((item) => ({
    oid: item.menu_cd,
    title: item.menu_nm,
    icon: item.icon || undefined,
    depth: calculateDepth(item.menu_cd),
    parentId: item.up_menu_cd || "0",
    path: item.url || undefined,
    sortRef: item.sort,
  }));
};

const useMenuData = () => {
  const setMenuList = useSetAtom(menuState);
  const accessToken = readAccessToken();

  const { data: menuData, isLoading } = useQuery<MenuType[]>({
    queryKey: [GET_MENU],
    queryFn: async () => {
      const res = await request<BaseResponse<SyaMenuResponse[]>>({
        method: "GET",
        url: `/app/test/menus`,
      });
      // 백엔드 응답을 프론트엔드 형식으로 변환
      return transformMenuData(res.data || []);
    },
    enabled: !!accessToken,
    retry: 1,
  });

  useEffect(() => {
    // 로딩 중이면 아직 처리하지 않음
    if (isLoading && accessToken) return;

    // API 데이터가 있으면 사용하고, 없으면 더미 데이터 사용
    const dataToUse = menuData && menuData.length > 0 ? menuData : menuListDummy;
    MenuSet(dataToUse);
    if (dataToUse && dataToUse.length > 0) {
      setMenuList(buildMenuTree(dataToUse));
    }
  }, [menuData, isLoading, accessToken, setMenuList]);
};

export default useMenuData;
