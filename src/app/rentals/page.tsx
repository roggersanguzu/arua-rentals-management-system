import type {Metadata} from "next";
import {SiteHeader} from "@/components/marketing/site-header";
import {MarketplaceSearch} from "@/components/marketplace/marketplace-search";
export const metadata:Metadata={title:"Find a rental",description:"Search verified rental rooms by dates, bedrooms, utilities, security, location and price."};
export const dynamic="force-dynamic";
export default function RentalsPage(){const today=new Date().toISOString().slice(0,10);return <div className="marketplace-page"><SiteHeader/><MarketplaceSearch today={today}/></div>}
