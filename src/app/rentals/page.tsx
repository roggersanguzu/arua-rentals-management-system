import type {Metadata} from "next";
import {SiteHeader} from "@/components/marketing/site-header";
import {MarketplaceSearch} from "@/components/marketplace/marketplace-search";
export const metadata:Metadata={title:"Available Rentals in Arua, Uganda",description:"Search available and verified rental properties in Arua by date, bedrooms, utilities, security, location and price.",alternates:{canonical:"/rentals"},openGraph:{title:"Available Rentals in Arua, Uganda",description:"Find verified rental properties managed through Arua Rental Property Intelligence.",url:"/rentals"}};
export const dynamic="force-dynamic";
export default function RentalsPage(){const today=new Date().toISOString().slice(0,10);return <div className="marketplace-page"><SiteHeader/><MarketplaceSearch today={today}/></div>}
