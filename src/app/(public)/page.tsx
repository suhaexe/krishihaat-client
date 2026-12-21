import HeroSection from '@/components/home/HeroSection';
import OpenBatchesSection from '@/components/home/OpenBatchesSection';
import HowItWorksSection from '@/components/home/HowItWorksSection';
import {SeasonalShowcaseSection} from '@/components/home/SeasonalShowcaseSection';
import DistrictProvenanceSection from '@/components/home/DistrictProvenanceSection';
import ReviewsAndAiCtaSection from '@/components/home/ReviewsAndAiCtaSection';

export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <OpenBatchesSection />
      <HowItWorksSection />
      <SeasonalShowcaseSection />
      <DistrictProvenanceSection />
      <ReviewsAndAiCtaSection />
    </main>
  );
}