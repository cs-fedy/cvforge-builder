import ResetPasswordForm from "./reset-password-form";

interface ResetPasswordPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ResetPasswordPage({ params }: ResetPasswordPageProps) {
  const { locale } = await params;

  return <ResetPasswordForm locale={locale} />;
}

export async function generateMetadata({ params }: ResetPasswordPageProps) {
  const locale = (await params).locale;
  return { 
    title: "Reset Password - CVForge",
    description: "Reset your CVForge account password"
  };
}