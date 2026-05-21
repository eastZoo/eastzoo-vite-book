import * as S from "./Sidemenu.style";
import { useSetAtom } from "jotai";
import { menuState, MenuSet } from "@/store/menu";
import type { MenuItem, MenuType } from "@/types/menu";
import type { Permission } from "@/types/permission";
import { SidemenuTop } from "../../atoms/SidemenuTop";
import SidemenuList from "../SidemenuList";
import { useGetMenus } from "@/lib/hooks/useAuth";
import type { PermissionData } from "@/types/domain.types";
import { useEffect, useMemo } from "react";
import { buildMenuTree } from "@/lib/utils/buildMenuTree";

interface SidemenuProps {
  asideToggle?: any;
  permissions?: Permission[];
  onContextMenu: (event: React.MouseEvent, target: any) => void;
}

export const Sidemenu = ({
  asideToggle,
  permissions,
  onContextMenu,
}: SidemenuProps) => {
  // API에서 메뉴 및 권한 데이터 조회
  const { data: menuData, isLoading } = useGetMenus();
  const setMenuState = useSetAtom(menuState);

  const filterMenuByPermission = (
    menuList: MenuItem[],
    permissions: PermissionData[]
  ): MenuItem[] => {
    const hasPermission = (title: string) => {
      const permission = permissions.find((p) => p.pmsMenuName === title);
      return permission ? permission.pmsMenuActive === 1 : false;
    };

    const filterSubmenu = (submenu: MenuItem[]): MenuItem[] => {
      return submenu
        .map((item) => ({
          ...item,
          submenu: item.submenu ? filterSubmenu(item.submenu) : undefined,
        }))
        .filter((item) => hasPermission(item.title));
    };

    return filterSubmenu(menuList);
  };

  const menuTree = useMemo(() => {
    if (!menuData?.menus || menuData.menus.length === 0) {
      return [];
    }
    const tree = buildMenuTree([...menuData.menus]);
    return filterMenuByPermission(tree, menuData.permissions);
  }, [menuData]);

  // 메뉴 데이터를 전역 상태에 저장 (탭 생성 시 사용)
  useEffect(() => {
    if (menuData?.menus && menuData.menus.length > 0) {
      // 전역 변수 M에 원본 메뉴 데이터 저장
      MenuSet(menuData.menus);
      // atom에 트리 구조 저장
      setMenuState(menuTree as any);
    }
  }, [menuData, menuTree, setMenuState]);

  return (
    <S.SidemenuSection>
      <SidemenuTop asideToggle={asideToggle} />
      <SidemenuList menuList={menuTree} onContextMenu={onContextMenu} />
    </S.SidemenuSection>
  );
};
