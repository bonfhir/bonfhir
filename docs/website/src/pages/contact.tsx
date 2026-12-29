import React, { FormEvent, useEffect, useRef, useState } from "react";
import Link from "@docusaurus/Link";
import Layout from "@theme/Layout";
import { classnames } from "@site/src/helpers";
import homeStyles from "./index.module.css";
import styles from "./contact.module.css";

// HubSpot's public form endpoint. The portal and form IDs are not secrets.
const FORM_ENDPOINT =
  "https://api.hsforms.com/submissions/v3/integration/submit/342979380/203bc686-50ad-4463-86af-850dcc688878";
const FIELD_NAMES = ["firstname", "lastname", "email", "message"];
const FALLBACK_EMAIL = "info@tobogganlabs.com";

export default function Contact(): JSX.Element {
  return (
    <Layout
      title="Get in Touch"
      description="Contact the team behind bonFHIR about your FHIR project."
    >
      <main className={classnames(["container", styles.contact])}>
        <h1>Get in Touch</h1>
        <p>
          Tell us about your FHIR project or data model, and what you need help
          with.
        </p>
        <ContactForm />
      </main>
    </Layout>
  );
}

function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Disabling the button drops keyboard focus, so put it back afterwards.
  useEffect(() => {
    if (status === "sent" || status === "error") {
      buttonRef.current?.focus();
    }
  }, [status]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") {
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fields: FIELD_NAMES.map((name) => ({
            objectTypeId: "0-1",
            name,
            value: data.get(name),
          })),
          // No pageUri: HubSpot silently files messages as spam when they name
          // a domain that is not registered in the account.
          context: { pageName: "BonFHIR contact page" },
        }),
      });
      if (response.status !== 200) {
        throw new Error(`Unexpected status ${response.status}`);
      }
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    // "post" keeps the details out of the URL if JavaScript is unavailable.
    <form className={styles.form} method="post" onSubmit={onSubmit}>
      <div>
        <label htmlFor="firstname">First name</label>
        <input
          id="firstname"
          name="firstname"
          type="text"
          autoComplete="given-name"
          required
        />
      </div>
      <div>
        <label htmlFor="lastname">Last name</label>
        <input
          id="lastname"
          name="lastname"
          type="text"
          autoComplete="family-name"
          required
        />
      </div>
      <div>
        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
        />
      </div>
      <div>
        <label htmlFor="message">Message</label>
        <textarea
          id="message"
          name="message"
          rows={6}
          autoComplete="off"
          required
        />
      </div>
      <p>All fields are required.</p>
      <button
        ref={buttonRef}
        type="submit"
        className={classnames([homeStyles.ctaButton, styles.submit])}
        disabled={status === "sending"}
      >
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
      <div>
        <div role="status">
          {status === "sent" && (
            <div className="alert alert--success">
              Thanks for your message. We'll reply by email.
            </div>
          )}
        </div>
        <div role="alert">
          {status === "error" && (
            <div className="alert alert--danger">
              We couldn't send your message. Please try again, or email us at{" "}
              <a href={`mailto:${FALLBACK_EMAIL}`}>{FALLBACK_EMAIL}</a>.
            </div>
          )}
        </div>
      </div>
      <p>
        We use these details to reply to you. Read our{" "}
        <Link to="https://tobogganlabs.com/en/legal/privacy">
          privacy policy
        </Link>
        .
      </p>
    </form>
  );
}
