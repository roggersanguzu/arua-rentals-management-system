import type {Metadata} from "next";
import {SiteHeader} from "@/components/marketing/site-header";
import {MarketplaceSearch} from "@/components/marketplace/marketplace-search";
export const metadata:Metadata={title:"Find a rental",description:"Search verified rental rooms by dates, bedrooms, utilities, security, location and price."};
export default function RentalsPage(){return <div className="marketplace-page"><SiteHeader/><MarketplaceSearch/></div>}
