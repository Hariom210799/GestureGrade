import React from 'react';
import type { ReactNode, ErrorInfo } from 'react';
import { Box, Card, CardContent, Typography, Button, Container } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
}

/**
 * Error Boundary Component
 *
 * Catches React component errors and displays a user-friendly error page
 * instead of crashing the entire application.
 *
 * Features:
 * - Catches React rendering errors
 * - Displays error details in development mode
 * - Provides reset button to recover from errors
 * - Graceful fallback UI
 *
 * @component
 */
export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  static getDerivedStateFromError(_error: Error) {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    this.setState({
      error,
      errorInfo,
    });
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError) {
      return (
        <Container maxWidth="md" sx={{ py: 4 }}>
          <Card sx={{ backgroundColor: '#ffebee', borderLeft: '4px solid #d32f2f' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                <ErrorOutline sx={{ fontSize: 48, color: '#d32f2f' }} />
                <Typography variant="h4" sx={{ color: '#d32f2f', fontWeight: 600 }}>
                  Something went wrong
                </Typography>
              </Box>

              <Typography variant="body1" sx={{ mb: 2, color: '#666' }}>
                GestureGrade encountered an unexpected error. Please try resetting the application.
              </Typography>

              {(import.meta as any).env.DEV && this.state.error && (
                <>
                  <Typography variant="h6" sx={{ mt: 3, mb: 1, fontWeight: 600, color: '#d32f2f' }}>
                    Error Details (Development Only):
                  </Typography>
                  <Box
                    sx={{
                      backgroundColor: '#fff3e0',
                      border: '1px solid #ffb74d',
                      borderRadius: 1,
                      p: 2,
                      mb: 2,
                      fontFamily: 'monospace',
                      fontSize: '0.875rem',
                      overflow: 'auto',
                      maxHeight: 300,
                    }}
                  >
                    <Typography component="pre" sx={{ margin: 0 }}>
                      {this.state.error.toString()}
                    </Typography>
                    {this.state.errorInfo?.componentStack && (
                      <>
                        <Typography variant="body2" sx={{ mt: 2, mb: 1, fontWeight: 600 }}>
                          Component Stack:
                        </Typography>
                        <Typography component="pre" sx={{ margin: 0, fontSize: '0.75rem' }}>
                          {this.state.errorInfo.componentStack}
                        </Typography>
                      </>
                    )}
                  </Box>
                </>
              )}

              <Button
                variant="contained"
                color="error"
                onClick={this.handleReset}
                sx={{ mt: 2 }}
              >
                Reset Application
              </Button>
            </CardContent>
          </Card>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
