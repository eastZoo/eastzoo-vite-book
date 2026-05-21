import * as S from "./Sidemenu.style";
import type { MenuItem } from "@/types/menu";
import { useMemo } from "react";
import { SidemenuTop } from "../../atoms/SidemenuTop";
import SidemenuList from "../SidemenuList";
import { SidemenuFooter } from "../../atoms/SidemenuFooter";
import { buildMenuTree } from "@/lib/utils/buildMenuTree";
import { useGetMenus } from "@/lib/hooks/useAuth";
import type { PermissionData } from "@/types/domain.types";

interface SidemenuProps {
  asideToggle?: any;
  onContextMenu: (event: React.MouseEvent, target: any) => void;
}

export const Sidemenu = ({ asideToggle, onContextMenu }: SidemenuProps) => {
  // API에서 메뉴 및 권한 데이터 조회
  const { data: menuData, isLoading } = useGetMenus();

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

  if (isLoading) {
    return (
      <S.SidemenuSection>
        <SidemenuTop asideToggle={asideToggle} />
        <div style={{ padding: "16px", color: "#888" }}>메뉴 로딩중...</div>
        <SidemenuFooter />
      </S.SidemenuSection>
    );
  }

  return (
    <S.SidemenuSection>
      <SidemenuTop asideToggle={asideToggle} />
      <SidemenuList menuList={menuTree} onContextMenu={onContextMenu} />
      <SidemenuFooter />
    </S.SidemenuSection>
  );
};
