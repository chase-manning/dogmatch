import copy from "../../app/copy/site.json";
import Seo from "../../components/Seo";

const SharedResultsPage = () => <Seo {...copy.pages["/results"]} />;

export default SharedResultsPage;
