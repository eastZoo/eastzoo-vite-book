import { Link } from "react-router-dom";
import styled from "styled-components";

/**
 * 404 페이지
 * - 없는 경로 접근 시 표시
 */
export default function NotFoundPage() {
  return (
    <>
      <title>404 - 페이지 없음</title>
      <Container>
        <Content>
          <ErrorCode>404</ErrorCode>
          <Divider />
          <Message>
            <Title>페이지를 찾을 수 없습니다</Title>
            <Description>
              요청하신 페이지가 존재하지 않거나, 이동되었거나, 삭제되었을 수
              있습니다.
            </Description>
          </Message>
          <HomeButton to="/">홈으로 돌아가기</HomeButton>
        </Content>
      </Container>
    </>
  );
}

// ── Styled Components ────────────────────────────────────────────

const Container = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  background: ${(props) => props.theme.colors.black4};
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 48px;
  background: ${(props) => props.theme.colors.white100};
  border-radius: 12px;
  box-shadow: ${(props) => props.theme.shadows.card};
`;

const ErrorCode = styled.h1`
  margin: 0;
  font-size: 120px;
  font-weight: 700;
  line-height: 1;
  color: ${(props) => props.theme.colors.primary100};
  letter-spacing: -4px;
`;

const Divider = styled.div`
  width: 60px;
  height: 4px;
  margin: 24px 0;
  background: ${(props) => props.theme.colors.black12};
  border-radius: 2px;
`;

const Message = styled.div`
  margin-bottom: 32px;
`;

const Title = styled.h2`
  margin: 0 0 12px;
  font-size: 24px;
  font-weight: 600;
  color: ${(props) => props.theme.colors.black80};
`;

const Description = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: ${(props) => props.theme.colors.black38};
  max-width: 320px;
`;

const HomeButton = styled(Link)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 12px 32px;
  font-size: 14px;
  font-weight: 500;
  color: ${(props) => props.theme.colors.white100};
  background: ${(props) => props.theme.colors.primary100};
  border-radius: 8px;
  text-decoration: none;
  transition: background 0.2s ease;

  &:hover {
    background: ${(props) => props.theme.colors.primaryHover};
  }
`;
