import { EnquiryForm } from '../../components/EnquiryForm';

export const metadata = { title: 'About Us | theessentialImports' };

export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto py-10 px-6 grid gap-10 md:grid-cols-2 items-start">
      <div>
        <h1 className="text-3xl font-bold mb-6">About Us</h1>
        <div className="space-y-5 text-sm leading-relaxed text-gray-700">
          <p className="whitespace-pre-line">
            {`Rooted in tradition since 1947, our family has crafted pure essential oils with care and expertise. Now based in Canada, we proudly import these time-honored oils, bridging generations of knowledge with modern demand. Our mission is to deliver nature's essence, backed by heritage, to businesses across the globe.`}
          </p>
          <p>
            We are passionate about sourcing pure, authentic essential and carrier oils. Our mission is to provide high-quality aromatics with transparency, sustainability, and customer education at the forefront.
          </p>
          <p>
            From artisan distillers to bulk procurement, we curate each batch with careful sensory evaluation and lot traceability. We believe in honest specifications, responsible sourcing, and empowering creators—from hobbyists to formulators.
          </p>
          <p>
            Have a question about a product, bulk pricing, or an order? Reach out using the form and our team will respond promptly.
          </p>
        </div>
      </div>
      <div>
        <EnquiryForm />
      </div>
    </div>
  );
}
