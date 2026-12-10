import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "styled-components";
import { AuthProvider } from "./contexts/AuthContext";
import { AppRotas } from "./rotas/AppRotas";
import { GlobalStyle } from "./styles/GlobalStyle";
import { theme } from "./styles/theme";

export function App() {
  return (
    <ThemeProvider theme={theme}>
      <GlobalStyle />
      <BrowserRouter>
        <AuthProvider>
          <AppRotas />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
