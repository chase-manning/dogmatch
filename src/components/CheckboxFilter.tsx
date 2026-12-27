import styled from "styled-components";

const StyledCheckboxFilter = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
`;

const Label = styled.label`
  display: flex;
  align-items: center;
  cursor: pointer;

  @media (max-width: 900px) {
    padding: 0.5rem 0;
  }
`;

const Checkbox = styled.input`
  margin-right: 1.3rem;
  cursor: pointer;

  @media (max-width: 900px) {
    width: 2.4rem;
    height: 2.4rem;
  }
`;

const Option = styled.div`
  font-size: 1.6rem;
  font-weight: 500;

  @media (max-width: 900px) {
    font-size: 2.2rem;
  }
`;

interface Props {
  options: string[];
  selected: string[];
  toggleSelected: (option: string) => void;
}

const CheckboxFilter = ({ options, selected, toggleSelected }: Props) => {
  return (
    <StyledCheckboxFilter>
      {options.map((option: string) => (
        <Label key={option}>
          <Checkbox
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => toggleSelected(option)}
          />
          <Option>{option}</Option>
        </Label>
      ))}
    </StyledCheckboxFilter>
  );
};

export default CheckboxFilter;
