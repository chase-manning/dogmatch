import styled from "styled-components";

import searchIcon from "../assets/search.svg";

const StyledSearch = styled.div<{
  width: string;
  $mobileWidth?: string;
  $height?: string;
}>`
  border: solid 1px var(--sub);
  border-radius: 1rem;
  padding: 0.7rem 1.4rem;
  display: flex;
  align-items: center;
  width: ${(props) => props.width};
  height: ${(props) => props.$height || "auto"};

  @media (max-width: 900px) {
    width: ${(props) => props.$mobileWidth || props.width};
    max-width: 100%;
  }
`;

const Icon = styled.img`
  height: 2.4rem;
`;

const Input = styled.input`
  font-size: 2.4rem;
  font-weight: 400;
  height: 3rem;
  flex: 1;
  min-width: 0;
  padding-left: 1rem;
  font-family: "Jost", sans-serif;
  color: var(--main);

  &::placeholder {
    color: var(--sub);
  }
`;

interface Props
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "width" | "height"
  > {
  value: string;
  setValue: (value: string) => void;
  placeholder: string;
  width: string;
  mobileWidth?: string;
  height?: string;
}

const Search = ({
  value,
  setValue,
  placeholder,
  width,
  mobileWidth,
  height,
  ...inputProps
}: Props) => {
  return (
    <StyledSearch width={width} $mobileWidth={mobileWidth} $height={height}>
      <Icon src={searchIcon} alt="" />
      <Input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        {...inputProps}
      />
    </StyledSearch>
  );
};

export default Search;
