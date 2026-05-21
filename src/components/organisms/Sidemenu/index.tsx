import * as S from "./Sidemenu.style";
import { useAtomValue } from "jotai";
import { menuState } from "@/store/menu";
import type { MenuItem } from "@/types/menu";
import type { Permission } from "@/types/permission";
import { SidemenuTop } from "../../atoms/SidemenuTop";
import SidemenuList from "../SidemenuList";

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
  const menuList = useAtomValue(menuState);

  /**
   * 권한 기반 메뉴 필터링
   * permissions가 없으면 모든 메뉴 표시
   */
  const filterMenuByPermission = (
    menus: MenuItem[],
    perms?: Permission[]
  ): MenuItem[] => {
    // 권한 목록이 없으면 필터링 없이 모든 메뉴 반환
    if (!perms || perms.length === 0) {
      return menus;
    }

    const hasPermission = (title: string) => {
      const permission = perms.find((p) => p.pmsMenuName === title);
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

    return filterSubmenu(menus);
  };

  // API에서 가져온 menuList 사용 (atom 값)
  const filteredMenuList = filterMenuByPermission(menuList, permissions);

  return (
    <S.SidemenuSection>
      <SidemenuTop asideToggle={asideToggle} />
      <SidemenuList
        menuList={filteredMenuList}
        onContextMenu={onContextMenu}
      />
    </S.SidemenuSection>
  );
};
