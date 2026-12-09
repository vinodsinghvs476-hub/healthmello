import ContactForm from '../components/ContactForm';

export const metadata = {
  title: 'Contact HealthMello',
  description: 'Get in touch with the HealthMello team for questions, feedback, corrections or partnership enquiries.',
};

export default function ContactPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container page-intro">
          <div className="eyebrow">We’re listening</div>
          <h1>Let’s talk about better living.</h1>
          <p>Have a question, spotted something we should correct, or want to work with HealthMello? Send us a note. We’d love to hear from you.</p>
        </div>
      </section>
      <section className="section">
        <div className="container" style={{maxWidth: 820}}>
          <div className="comment-panel">
            <div className="eyebrow">Contact the team</div>
            <h2>Send us a message</h2>
            <p>We usually respond to genuine enquiries as soon as we can. Please don’t include private medical or other sensitive information.</p>
            <ContactForm />
          </div>
          <p className="muted" style={{fontSize:13, marginTop:22}}>For health concerns or urgent symptoms, please contact a qualified healthcare professional or local emergency service. HealthMello cannot provide individual diagnosis or treatment.</p>
        </div>
      </section>
    </>
  );
}
