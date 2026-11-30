import { getTranslations } from "next-intl/server";
import { HeroHomeSection } from "@/widgets/Hero";
import { DirectorHomeSection } from "@/widgets/Director";
import { NewsHomeSection } from "@/widgets/NewsHome";
import { ShopHomeSection } from "@/widgets/ShopHome";
import { AppealsCenterSection } from "@/widgets/AppealsCenter";
import { VideosPhotoHomeSection } from "@/widgets/VideosPhotoHome";
import { PersonalSection } from "@/widgets/Personal";
import { WorkSection } from "@/widgets/Work";
import { JsonLd } from "@/shared/ui/JsonLd";
import { SITE_URL, ORGANIZATION } from "@/shared/config/site";

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const name = t("siteName");
  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name,
    alternateName: ORGANIZATION.names.filter((other) => other !== name),
    url: `${SITE_URL}/${locale}`,
    inLanguage: locale,
    publisher: { "@id": `${SITE_URL}/#organization` },
  };

  return (
    <main>
      <JsonLd data={website} />
      <HeroHomeSection/>
      <PersonalSection />
      <AppealsCenterSection/>
      <WorkSection />
      <NewsHomeSection/>
      <ShopHomeSection/>
      <VideosPhotoHomeSection/>
      <DirectorHomeSection />
    </main>
  );
}