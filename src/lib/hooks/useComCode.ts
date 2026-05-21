/**
 * useComCode.ts - 공통코드 관리 React Query 훅
 *
 * 메인 코드 / 서브 코드 조회, 저장 API 훅
 */

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/axios";
import { useToast } from "@/components/containers/Toast";
import type { ApiSuccessResponse } from "@/types/api";

// Query Keys
export const COM_CODE_QUERY_KEYS = {
  codeMain: ["basicinfo", "code-main"] as const,
  codeSub: (mainCd: string) => ["basicinfo", "code-sub", mainCd] as const,
};

/** 메인 코드 항목 타입 */
export interface CodeMainItem {
  main_cd: string;
  main_nm: string;
  sys_yn: string;
  use_yn: string;
  mng_cd1: string | null;
  mng_cd2: string | null;
  sort: number;
  // 클라이언트 전용 플래그
  _isNew?: boolean;
  _isDeleted?: boolean;
  _isModified?: boolean;
}

/** 서브 코드 항목 타입 */
export interface CodeSubItem {
  main_cd: string;
  sub_cd: string;
  sub_nm: string;
  code: string | null;
  sys_yn: string;
  use_yn: string;
  mng_cd1: string | null;
  mng_cd2: string | null;
  sort: number;
  // 클라이언트 전용 플래그
  _isNew?: boolean;
  _isDeleted?: boolean;
  _isModified?: boolean;
}

/**
 * 메인 코드 목록 조회 훅
 */
export function useCodeMainList() {
  return useQuery({
    queryKey: COM_CODE_QUERY_KEYS.codeMain,
    queryFn: async () => {
      const { data } = await api.get<ApiSuccessResponse<CodeMainItem[]>>(
        "/api/app/basicinfo/code-main"
      );
      return data.data || [];
    },
  });
}

/**
 * 서브 코드 목록 조회 훅
 */
export function useCodeSubList(mainCd: string | null) {
  return useQuery({
    queryKey: COM_CODE_QUERY_KEYS.codeSub(mainCd || ""),
    queryFn: async () => {
      if (!mainCd) return [];
      const { data } = await api.get<ApiSuccessResponse<CodeSubItem[]>>(
        `/api/app/basicinfo/code-sub?mainCd=${mainCd}`
      );
      return data.data || [];
    },
    enabled: !!mainCd,
  });
}

/**
 * 메인 코드 일괄 저장 훅
 */
export function useSaveCodeMain() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (items: CodeMainItem[]) => {
      const { data } = await api.post<
        ApiSuccessResponse<{ savedCount: number; deletedCount: number }>
      >("/api/app/basicinfo/code-main/save", { items });
      return data;
    },
    onSuccess: (data) => {
      const result = data.data;
      showToast({
        message: `저장 완료 (저장: ${result?.savedCount || 0}건, 삭제: ${result?.deletedCount || 0}건)`,
        type: "success",
      });
      queryClient.invalidateQueries({
        queryKey: COM_CODE_QUERY_KEYS.codeMain,
      });
    },
    onError: () => {
      showToast({ message: "메인 코드 저장에 실패했습니다.", type: "error" });
    },
  });
}

/**
 * 서브 코드 일괄 저장 훅
 */
export function useSaveCodeSub() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mainCd,
      items,
    }: {
      mainCd: string;
      items: CodeSubItem[];
    }) => {
      const { data } = await api.post<
        ApiSuccessResponse<{ savedCount: number; deletedCount: number }>
      >("/api/app/basicinfo/code-sub/save", { mainCd, items });
      return data;
    },
    onSuccess: (data, variables) => {
      const result = data.data;
      showToast({
        message: `저장 완료 (저장: ${result?.savedCount || 0}건, 삭제: ${result?.deletedCount || 0}건)`,
        type: "success",
      });
      queryClient.invalidateQueries({
        queryKey: COM_CODE_QUERY_KEYS.codeSub(variables.mainCd),
      });
    },
    onError: () => {
      showToast({ message: "서브 코드 저장에 실패했습니다.", type: "error" });
    },
  });
}

/**
 * 메인 코드 삭제 훅 (하위 코드 cascade 삭제)
 * - 하위 코드를 먼저 save 엔드포인트로 삭제한 뒤 메인 코드 삭제
 */
export function useDeleteCodeMain() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mainCd,
      mainItem,
      subItems,
    }: {
      mainCd: string;
      mainItem: CodeMainItem;
      subItems: CodeSubItem[];
    }) => {
      // 1. 하위 코드 일괄 삭제 (존재하는 경우)
      if (subItems.length > 0) {
        await api.post("/api/app/basicinfo/code-sub/save", {
          mainCd,
          items: subItems.map((item) => ({ ...item, _isDeleted: true })),
        });
      }

      // 2. 메인 코드 삭제
      const { data } = await api.post<
        ApiSuccessResponse<{ savedCount: number; deletedCount: number }>
      >("/api/app/basicinfo/code-main/save", {
        items: [{ ...mainItem, _isDeleted: true }],
      });
      return data;
    },
    onSuccess: () => {
      showToast({ message: "삭제가 완료되었습니다.", type: "success" });
      queryClient.invalidateQueries({
        queryKey: COM_CODE_QUERY_KEYS.codeMain,
      });
    },
    onError: () => {
      showToast({ message: "삭제에 실패했습니다.", type: "error" });
    },
  });
}

/** 셀렉트박스 옵션 타입 */
export interface SelectOption {
  value: string;
  label: string;
}

/** sub_cd → 필터 값 매핑 (공개 범위 SY02) */
export const VISIBILITY_VALUE_MAP: Record<string, string> = {
  SY02000001: "public",
  SY02000002: "team",
  SY02000003: "team-sub",
  SY02000004: "private",
};

/** sub_cd → 필터 값 매핑 (벡터화 상태 AP02) */
export const VECTOR_STATUS_VALUE_MAP: Record<string, string> = {
  AP02000001: "complete",
  AP02000002: "pending",
  AP02000003: "error",
};

/**
 * 공통코드를 셀렉트박스 옵션으로 변환하는 훅
 * @param mainCd 메인 코드 (예: 'SY02', 'SY03', 'AP02')
 * @param placeholder 플레이스홀더 라벨 (예: '파일 유형', '공개 범위')
 * @param valueMapping sub_cd → 실제 필터 값으로 변환하는 매핑 (선택적)
 * @returns 셀렉트박스 옵션 배열
 */
export function useCodeSubSelectOptions(
  mainCd: string,
  placeholder?: string,
  valueMapping?: Record<string, string>
): { options: SelectOption[]; isLoading: boolean } {
  const { data: codeList = [], isLoading } = useCodeSubList(mainCd);

  const options: SelectOption[] = useMemo(() => {
    // 플레이스홀더 옵션 (value가 빈 문자열)
    const placeholderOption: SelectOption[] = placeholder
      ? [{ value: "", label: placeholder }]
      : [];

    // API 데이터를 셀렉트 옵션 형식으로 변환
    const codeOptions: SelectOption[] = codeList
      .filter((item) => item.use_yn === "Y") // 사용 여부가 'Y'인 것만
      .sort((a, b) => a.sort - b.sort) // sort 순서대로 정렬
      .map((item) => {
        // valueMapping이 있으면 sub_cd를 매핑된 값으로 변환
        let value = item.code || item.sub_cd;
        if (valueMapping && valueMapping[item.sub_cd]) {
          value = valueMapping[item.sub_cd];
        }
        return {
          value,
          label: item.sub_nm,
        };
      });

    return [...placeholderOption, ...codeOptions];
  }, [codeList, placeholder, valueMapping]);

  return { options, isLoading };
}

/**
 * 서브 코드 삭제 훅
 */
export function useDeleteCodeSub() {
  const { showToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      mainCd,
      subItem,
    }: {
      mainCd: string;
      subCd: string;
      subItem: CodeSubItem;
    }) => {
      const { data } = await api.post<
        ApiSuccessResponse<{ savedCount: number; deletedCount: number }>
      >("/api/app/basicinfo/code-sub/save", {
        mainCd,
        items: [{ ...subItem, _isDeleted: true }],
      });
      return data;
    },
    onSuccess: (_, variables) => {
      showToast({ message: "삭제가 완료되었습니다.", type: "success" });
      queryClient.invalidateQueries({
        queryKey: COM_CODE_QUERY_KEYS.codeSub(variables.mainCd),
      });
    },
    onError: () => {
      showToast({ message: "삭제에 실패했습니다.", type: "error" });
    },
  });
}
