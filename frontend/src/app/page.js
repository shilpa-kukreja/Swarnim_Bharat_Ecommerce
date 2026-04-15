import BestSeller from "./components/BestSeller";
import Footer from "./components/Footer";
import Header from "./components/Header";
import Navbar from "./components/Navbar";
import Newcollection from "./components/NewCollection";
import Video from "./components/Video";
import Blog from "./components/Blogs";
import ImageSection from "./components/ImageSection";
import Newsletter from "./components/Newsletter";
import InformationVideo from "./components/InformationVideo";
import AboutPage from "./components/About";
import RecentlyViewed from "./components/RecentlyViewed";


export default function Home() {
  return (
   <>
   <Navbar/>
   <Header/>
   <AboutPage/>
   <Video/>
   <RecentlyViewed/>
   <BestSeller/>
   <InformationVideo/>
   <Newcollection/>
   <Blog/>
   <ImageSection/>
   <Newsletter/>
   <Footer/>
   
   </>
  );
}
