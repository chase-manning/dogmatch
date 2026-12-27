import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";
import { getHead } from "../app/site.mjs";

interface Props {
  title: string;
  description: string;
  image?: string;
  noindex?: boolean;
}

const Seo = (props: Props): JSX.Element => {
  const { pathname } = useLocation();
  return <Helmet defer={false} {...getHead({ ...props, path: pathname })} />;
};

export default Seo;
