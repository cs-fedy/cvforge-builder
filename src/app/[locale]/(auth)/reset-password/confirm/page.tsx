import ResetPasswordConfirmForm from "./reset-password-confirm-form";

interface ResetPasswordConfirmPageProps {
  params: Promise<{ locale: string }>;
}

export default async function ResetPasswordConfirmPage({ params }: ResetPasswordConfirmPageProps) {
  const { locale } = await params;

  return <ResetPasswordConfirmForm locale={locale} />;
}

export async function generateMetadata({ params }: ResetPasswordConfirmPageProps) {
  const locale = (await params).locale;
  return { 
    title: "Confirm Password Reset - CVForge",
    description: "Set your new CVForge account password"
  };
}