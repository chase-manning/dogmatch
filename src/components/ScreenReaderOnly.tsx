import styled from "styled-components";

/** Read out, but not drawn. */
const ScreenReaderOnly = styled.div`
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
`;

export default ScreenReaderOnly;
