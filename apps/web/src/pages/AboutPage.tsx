import { Shield } from 'lucide-react';
import { BackButton } from '@/components/shell/AppShell';
import { GetAppSection } from '@/components/common/GetAppSection';
import { usePinOor } from '@/lib/PinOorContext';

export default function AboutPage() {
  const { t } = usePinOor();

  return (
    <>
      <BackButton to="/" />

      <h1 className="m-0 text-[28px] font-bold">
        {t('About and privacy', 'தகவல் மற்றும் தனியுரிமை')}
      </h1>

      <section className="cc-card p-5 flex flex-col gap-3">
        <h2 className="m-0 text-[22px] font-bold flex items-center gap-2">
          <Shield size={22} strokeWidth={1.75} aria-hidden="true" />
          <span>{t('Privacy promise', 'தனியுரிமை உறுதிமொழி')}</span>
        </h2>
        <ul className="m-0 pl-5 flex flex-col gap-2 text-[18px]">
          <li>
            {t(
              'No login required to view, support, or report civic issues.',
              'புகார்களைப் பார்க்கவும், ஆதரவளிக்கவும், பதிவு செய்யவும் உள்நுழைவு தேவையில்லை.'
            )}
          </li>
          <li>
            {t(
              'No personal data (name, phone number, or email) is collected by our server. Any optional Name / Street you type for GCC handoff stays strictly on your own phone.',
              'பெயர், தொலைபேசி எண், மின்னஞ்சல் எதுவும் சேவையகத்தில் சேகரிக்கப்படாது.'
            )}
          </li>
          <li>
            {t(
              'Photo location metadata (EXIF/GPS) is stripped automatically via browser canvas re-encoding before upload and again on Cloudinary ingestion.',
              'புகைப்படத்தில் உள்ள இடம் சார்ந்த மெட்டாடேட்டா (EXIF/GPS) பதிவேற்றத்தின் முன் தானாக நீக்கப்படும்.'
            )}
          </li>
          <li>
            {t(
              'Offline reports are stored safely inside IndexedDB on your device and never deleted until the server returns a confirmed ID.',
              'இணையம் இல்லாத போது புகார்கள் உங்கள் சாதனத்தில் பாதுகாப்பாக சேமிக்கப்படும்.'
            )}
          </li>
        </ul>
      </section>

      <section className="cc-card-amber p-5 flex flex-col gap-2">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Independent community tracker', 'சுயாதீன சமூகப் புகார் தளம்')}
        </h2>
        <p className="m-0 text-[18px]">
          {t(
            'PinOor is an independent community project for Pallikaranai (Wards 190 & 191), South Chennai. It is NOT affiliated with Greater Chennai Corporation (GCC), CMWSSB, TNPDCL, or any government agency.',
            'PinOor என்பது பள்ளிக்கரணை (வார்டு 190 & 191) மக்களுக்கான சுயாதீன சமூக முயற்சி. இது எந்த அரசுத் துறையையும் சார்ந்தது அல்ல.'
          )}
        </p>
        <p className="m-0 text-[17px]">
          {t(
            'Always use the “File officially” links (GCC 1913 / PGR / WhatsApp 94450 61913) to lodge a formal government complaint.',
            'அதிகாரப்பூர்வ அரசு புகாருக்கு “அதிகாரப்பூர்வமாக புகார் அளி” இணைப்புகளைப் பயன்படுத்தவும்.'
          )}
        </p>
      </section>

      <section className="cc-card p-5 flex flex-col gap-2">
        <h2 className="m-0 text-[22px] font-bold">
          {t('Approximate ward boundaries', 'தோராய வார்டு எல்லைகள்')}
        </h2>
        <p className="m-0 text-[18px] text-[var(--text-muted)]">
          {t(
            'Ward 190 and Ward 191 outlines shown on the map are approximate community boundaries until official GCC GeoJSON boundaries are imported. Map tiles come from OpenStreetMap and are not bulk-cached.',
            'வரைபடத்தில் காட்டப்படும் வார்டு 190 & 191 எல்லைகள் தோராயமானவை.'
          )}
        </p>
      </section>

      <GetAppSection />
    </>
  );
}
