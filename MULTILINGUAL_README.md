# Suraksha One - Multilingual Tourism Safety Platform

## 🌍 **Multilingual Support**

This application now supports **4 languages**:
- 🇺🇸 **English** (Default)
- 🇮🇳 **हिंदी** (Hindi)  
- 🇪🇸 **Español** (Spanish)
- 🇫🇷 **Français** (French)

## 🚀 **Getting Started**

### Prerequisites
- Node.js 18+ 
- npm or yarn
- Modern web browser

### Installation
```bash
# Clone the repository
git clone [repository-url]
cd "New folder (6)"

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at: `http://localhost:8081`

## 🌟 **Key Features**

### 1. **Multilingual Interface**
- Automatic language detection based on browser settings
- Manual language switcher with flag icons
- Persistent language selection (stored in localStorage)
- Complete translation coverage for all UI elements

### 2. **Google Maps Integration**
- Real-time GPS location tracking
- Interactive map with safety zones
- Tourist area markers
- Live location sharing capabilities

### 3. **Blockchain Registration System**
- Secure user registration using Ethereum blockchain
- QR code generation with encrypted data
- Client-side data encryption (AES-256)
- Digital identity verification

### 4. **Safety Features**
- SOS emergency button
- Real-time alerts and notifications
- Safety score monitoring
- Geo-fencing alerts

## 🎨 **Translation System**

### Architecture
The internationalization system uses:
- **react-i18next**: Core translation framework
- **i18next-browser-languagedetector**: Automatic language detection
- **Modular JSON files**: Organized by feature/page

### Translation Files Structure
```
src/i18n/
├── index.ts              # i18n configuration
└── locales/
    ├── en.json          # English translations
    ├── hi.json          # Hindi translations  
    ├── es.json          # Spanish translations
    └── fr.json          # French translations
```

### Adding New Languages

1. **Create translation file**:
   ```bash
   # Copy existing translation file
   cp src/i18n/locales/en.json src/i18n/locales/[language-code].json
   ```

2. **Update i18n configuration**:
   ```typescript
   // src/i18n/index.ts
   import newLanguage from './locales/[language-code].json';
   
   const resources = {
     // ... existing languages
     [languageCode]: {
       translation: newLanguage
     }
   };
   ```

3. **Add to language selector**:
   ```typescript
   // src/components/LanguageSelector.tsx
   const languages = [
     // ... existing languages
     { code: '[language-code]', name: 'Language Name', flag: '🏁' }
   ];
   ```

### Translation Keys Organization

```json
{
  "app": {
    "name": "Application Name",
    "tagline": "Application Description"
  },
  "navigation": { /* Navigation elements */ },
  "auth": { /* Login/Register forms */ },
  "dashboard": { /* Dashboard content */ },
  "profile": { /* Profile management */ },
  "settings": { /* Application settings */ },
  "itinerary": { /* Travel planning */ },
  "blockchain": { /* Blockchain registration */ },
  "map": { /* Google Maps integration */ },
  "alerts": { /* Safety alerts */ },
  "errors": { /* Error messages */ },
  "common": { /* Shared UI elements */ }
}
```

## 🛠 **Development Guide**

### Using Translations in Components

```typescript
import { useTranslation } from 'react-i18next';

const MyComponent = () => {
  const { t } = useTranslation();
  
  return (
    <div>
      <h1>{t('dashboard.title')}</h1>
      <p>{t('dashboard.description')}</p>
    </div>
  );
};
```

### Language Switching
Users can switch languages using:
- **Language Selector Component**: Available in header/login
- **Programmatic Switching**: `i18n.changeLanguage('hi')`
- **Auto-detection**: Based on browser language preferences

### Environment Configuration

```env
# .env.local
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
VITE_BLOCKCHAIN_NETWORK_URL=http://localhost:8545
```

## 🔧 **Technical Stack**

### Frontend
- **React 18**: Component library
- **TypeScript**: Type safety
- **Vite**: Build tool & dev server
- **Tailwind CSS**: Styling framework
- **Shadcn/ui**: Component system

### Internationalization
- **react-i18next**: Translation framework
- **i18next-browser-languagedetector**: Browser language detection
- **JSON**: Translation storage format

### Blockchain
- **Hardhat**: Ethereum development environment
- **Ethers.js**: Web3 library
- **Solidity**: Smart contract language

### Mapping
- **Google Maps JavaScript API**: Interactive maps
- **Geolocation API**: GPS tracking

## 📱 **Usage Examples**

### Language Selector
The language selector appears in:
- Login/Register page (top-right)
- Dashboard header (next to logout)
- All major navigation areas

### Translation Coverage
All user-facing text is translated:
- Form labels and placeholders
- Button text and tooltips  
- Navigation menus
- Alert messages
- Error notifications
- Help text and descriptions

## 🚀 **Deployment**

### Build for Production
```bash
npm run build
```

### Deployment Checklist
- [ ] Google Maps API key configured
- [ ] Blockchain network endpoints set
- [ ] All translation files complete
- [ ] Language detection working
- [ ] Responsive design tested

## 🤝 **Contributing**

### Adding Translations
1. Fork the repository
2. Add new language file in `src/i18n/locales/`
3. Update language selector component
4. Test all features in new language
5. Submit pull request

### Translation Guidelines
- Keep translations contextually accurate
- Maintain consistent terminology
- Test UI layout with longer text
- Ensure cultural appropriateness
- Verify special characters display correctly

## 📞 **Support**

- **Development Server**: http://localhost:8081
- **Google Maps**: Integrated with live location
- **Blockchain**: Local Ethereum network support
- **Languages**: English, Hindi, Spanish, French

## 🔒 **Security Features**

- Client-side data encryption
- Blockchain-verified identities  
- Secure API communications
- Privacy-focused location sharing
- Emergency response integration

---

**Government of India Initiative** 🇮🇳
*Suraksha One - Your Digital Safety Companion*