# Setup Guide - Inventory Frontend

## Prerequisites

- Node.js 18+ or Bun
- npm or yarn package manager
- Git

## Installation Steps

### 1. Clone the Repository

```bash
git clone <repository-url>
cd mganik-fe
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

If you encounter peer dependency conflicts:

```bash
npm install --legacy-peer-deps
# or
npm install --force
```

### 3. Environment Configuration

Create a `.env.local` file in the project root:

```env
# API Configuration
NEXT_PUBLIC_API_URL=http://localhost:3001

# Optional: Analytics, monitoring, etc.
# NEXT_PUBLIC_GA_ID=xxx
```

### 4. Verify Installation

Check for any TypeScript errors:

```bash
npx tsc --noEmit
```

## Development

### Start Development Server

```bash
npm run dev
# or
yarn dev
```

The frontend will be available at: `http://localhost:3000`

### Features During Development

- Hot Module Replacement (HMR) for instant updates
- Fast Refresh for React components
- TypeScript type checking
- ESLint validation

### Development Workflow

1. **Create Feature Branch**

```bash
git checkout -b feature/your-feature-name
```

2. **Make Changes**
   - Edit components in `src/components/`
   - Add utilities in `src/utils/`
   - Update types in `src/types/`

3. **Test Changes**
   - View changes at `http://localhost:3000`
   - Check browser console for errors
   - Test all interactions

4. **Run Tests**

```bash
npm run test
```

5. **Lint Code**

```bash
npm run lint
```

6. **Commit Changes**

```bash
git add .
git commit -m "feat: describe your feature"
```

## Building for Production

### Build Optimization

```bash
npm run build
```

This command:

- Compiles TypeScript
- Bundles React components
- Optimizes CSS with Tailwind
- Generates static pages
- Creates optimized output in `.next/`

### Start Production Server

```bash
npm run start
```

Access the production build at: `http://localhost:3000`

### Generate Build Report

```bash
npm run build -- --analyze
# or use Bundle Analyzer
npm install --save-dev @next/bundle-analyzer
```

## Testing

### Run Tests

```bash
npm run test
# or watch mode
npm run test -- --watch
```

### Test Coverage

```bash
npm run test -- --coverage
```

### Test Files Location

Tests are located next to components:

```
src/components/__tests__/
```

## Deployment

### Vercel Deployment (Recommended)

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel
```

### Docker Deployment

```bash
# Build Docker image
docker build -t inventory-fe .

# Run container
docker run -p 3000:3000 inventory-fe
```

### Docker Compose

```bash
docker-compose up
```

### Environment in Production

Set environment variables in your deployment platform:

- Vercel: Project Settings → Environment Variables
- AWS: CloudFront → Origin Settings
- Azure: App Service → Configuration

## Troubleshooting

### Port 3000 Already in Use

```bash
# On macOS/Linux
lsof -i :3000
kill -9 <PID>

# On Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Module Not Found Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### TypeScript Errors

```bash
# Check types
npx tsc --noEmit

# Fix ESLint
npm run lint -- --fix
```

### Build Issues

```bash
# Clean build cache
rm -rf .next
npm run build
```

## API Integration

### Configure API Endpoint

The API URL is configured in `.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3001
```

### API Endpoints Used

- `GET /api/inventory/report` - Fetch inventory data
- `PATCH /api/inventory/{id}/reduce` - Reduce stock for a product

### Error Handling

The frontend includes comprehensive error handling:

- Network errors
- Server errors (5xx)
- Concurrency conflicts (409)
- Validation errors (400)
- Missing data errors (404)

## Performance Optimization

### Current Optimizations

- ✅ React.memo for table rows
- ✅ useMemo for category grouping
- ✅ SWR caching and deduplication
- ✅ Tailwind CSS purging
- ✅ Code splitting with Next.js

### Further Optimization

- Add image optimization with next/image
- Implement ISR (Incremental Static Regeneration)
- Add service worker for offline support
- Implement web worker for heavy computations

## Monitoring

### Browser DevTools

- React DevTools: Inspect component hierarchy
- Redux/State DevTools: Track state changes
- Network tab: Monitor API calls
- Console: Check for errors and warnings

### Logging

Enable debug logging:

```typescript
// In env files
NEXT_PUBLIC_DEBUG = true;
```

## Documentation

### Code Documentation

- JSDoc comments on functions and components
- README files in feature directories
- FRONTEND_SPEC.md for architecture details

### Component Documentation

Each component includes:

- Props interface documentation
- Usage examples
- Performance notes

## Advanced Configuration

### ESLint Rules

Edit `.eslintrc.json` to customize rules

### Tailwind Customization

Edit `tailwind.config.js` for:

- Custom colors
- Custom fonts
- Custom spacing
- New utilities

### Next.js Configuration

Edit `next.config.js` for:

- API routes
- Rewrites and redirects
- Custom webpack config
- Plugin configuration

## Git Conventions

### Branch Naming

- `feature/feature-name` - New features
- `bugfix/bug-description` - Bug fixes
- `chore/task-description` - Maintenance

### Commit Messages

```
feat: Add new feature
fix: Fix issue with component
docs: Update documentation
refactor: Improve code structure
test: Add tests for feature
chore: Update dependencies
```

## Common Commands Reference

```bash
# Development
npm run dev              # Start dev server
npm run build           # Build for production
npm run start           # Start prod server
npm run lint            # Run ESLint
npm run test            # Run tests
npm run test:watch      # Run tests in watch mode

# Maintenance
npm install             # Install dependencies
npm update              # Update packages
npm outdated            # Check for updates
npm audit               # Check for vulnerabilities
npm audit fix           # Fix vulnerabilities

# Formatting
npm run format          # Format code with Prettier
```

## Support & Resources

- Next.js Docs: https://nextjs.org/docs
- React Docs: https://react.dev
- TypeScript Docs: https://www.typescriptlang.org/docs
- Tailwind CSS: https://tailwindcss.com
- SWR: https://swr.vercel.app

## Best Practices

1. **Component Design**
   - Keep components small and focused
   - Use TypeScript for type safety
   - Memoize expensive computations

2. **State Management**
   - Use SWR for server state
   - Use React hooks for local state
   - Avoid prop drilling with context

3. **Performance**
   - Profile with React DevTools
   - Use React.memo wisely
   - Lazy load heavy components

4. **Testing**
   - Write tests for edge cases
   - Test user interactions
   - Mock API calls

5. **Code Quality**
   - Run ESLint before commits
   - Keep TypeScript strict
   - Add comments for complex logic

## License

[Add your license here]

## Contributing

[Add contributing guidelines here]
