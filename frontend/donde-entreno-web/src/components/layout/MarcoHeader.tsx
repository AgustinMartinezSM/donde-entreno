import { Header } from "./Header";

/*
  Header para páginas con secciones de borde a borde.

  contents en celular: el Header es sticky y dentro de una caja de su
  mismo alto no tendría recorrido para quedarse pegado.
*/
export function MarcoHeader() {
  return (
    <div className="contents max-sm:[&>header]:mx-0 sm:mx-auto sm:block sm:max-w-6xl sm:px-4 sm:py-5">
      <Header />
    </div>
  );
}
