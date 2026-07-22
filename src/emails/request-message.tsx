import { Body, Container, Head, Heading, Hr, Html, Preview, Section, Text } from "@react-email/components";

type RequestMessageEmailProps = {
  clientName: string;
  subject: string;
  body: string;
  reference: string;
  locale: "en-US" | "es-US";
};

export function RequestMessageEmail({ clientName, subject, body, reference, locale }: RequestMessageEmailProps) {
  return (
    <Html lang={locale === "es-US" ? "es" : "en"}>
      <Head />
      <Preview>{subject}</Preview>
      <Body style={{ backgroundColor: "#eeece4", color: "#171917", fontFamily: "Arial, sans-serif", margin: 0, padding: "32px 16px" }}>
        <Container style={{ backgroundColor: "#ffffff", borderRadius: 24, margin: "0 auto", maxWidth: 600, padding: 32 }}>
          <Text style={{ color: "#6958d9", fontSize: 11, fontWeight: 700, letterSpacing: 1.2, margin: 0, textTransform: "uppercase" }}>Booking Copilot · {reference}</Text>
          <Heading style={{ fontSize: 28, letterSpacing: -1, lineHeight: 1.15, margin: "20px 0 24px" }}>{subject}</Heading>
          <Section>
            <Text style={{ fontSize: 15, lineHeight: 1.7, margin: 0 }}>{clientName},</Text>
            {body.split("\n").filter(Boolean).map((paragraph) => <Text key={paragraph} style={{ fontSize: 15, lineHeight: 1.7 }}>{paragraph}</Text>)}
          </Section>
          <Hr style={{ borderColor: "#e4e1d8", margin: "28px 0 18px" }} />
          <Text style={{ color: "#6f716c", fontSize: 12, lineHeight: 1.5, margin: 0 }}>{locale === "es-US" ? "Responde a este correo si necesitas aclarar algún detalle." : "Reply to this email if you need to clarify any details."}</Text>
        </Container>
      </Body>
    </Html>
  );
}
