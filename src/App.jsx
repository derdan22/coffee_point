import { useEffect, useMemo, useRef, useState } from "react";
import { categories } from "./data/products.js";
import heroBannerOro from "./assets/hero/hero-banner-oro.png";
import heroBannerRossa from "./assets/hero/hero-banner-rossa.png";
import heroBannerCrema from "./assets/hero/hero-banner-crema.png";

const heroSlides = [
  {
    id: "oro",
    accent: "#e3a767",
    poster: heroBannerOro,
    alt: "Lavazza Qualità Oro — It's a break with coffee",
  },
  {
    id: "rossa",
    accent: "#c28b4f",
    poster: heroBannerRossa,
    alt: "Lavazza Qualità Rossa — It's a break with coffee",
  },
  {
    id: "crema",
    accent: "#7b4d37",
    poster: heroBannerCrema,
    alt: "Lavazza Crema e Gusto — It's a break with coffee",
  },
];

function productLabel(product) {
  return product.name.split(" ").slice(0, 2).join("\n");
}

function ProductLabel({ value }) {
  return value.split("\n").map((line, index) => (
    <span key={`${line}-${index}`}>
      {index > 0 && <br />}
      {line}
    </span>
  ));
}

function packSizeClass(product) {
  return product.packSize ? `pack-size-${product.packSize}` : "";
}

function formatCardPrice(price) {
  const match = String(price ?? "").match(/\d+/);
  return match ? `${match[0]} ₴` : "299 ₴";
}

function cartItemId(categoryIndex, productIndex) {
  return `${categoryIndex}-${productIndex}`;
}

function parseProductPrice(price) {
  const match = String(price ?? "").match(/\d+/);
  return match ? Number(match[0]) : 0;
}

function NavPlaceholder({ children, onCloseMenu }) {
  return (
    <a
      href="#"
      className="nav-placeholder"
      onClick={(event) => {
        event.preventDefault();
        onCloseMenu();
      }}
    >
      {children}
    </a>
  );
}

function ProductVisual({ product, className }) {
  if (product.image) {
    return (
      <div
        className={`${className} has-pack-image ${packSizeClass(product)}`.trim()}
        data-shape={product.shape}
      >
        <img className="product-pack-image" src={product.image} alt="" loading="lazy" decoding="async" />
      </div>
    );
  }

  return (
    <div className={className} data-shape={product.shape}>
      <ProductLabel value={productLabel(product)} />
    </div>
  );
}

function Header({ isFloating, isMenuOpen, onToggleMenu, onCloseMenu, onNavAction }) {
  return (
    <header className={`site-header${isFloating ? " is-floating" : ""}`} data-header>
      <a className="hero-logo" href="#top" aria-label="Coffee Point головна" onClick={onNavAction}>
        <span className="hero-logo-mark" aria-hidden="true">CP</span>
        <span>Coffee Point</span>
      </a>
      <button
        className="menu-toggle"
        type="button"
        aria-label={isMenuOpen ? "Закрити меню" : "Відкрити меню"}
        aria-expanded={isMenuOpen}
        onClick={onToggleMenu}
      >
        <span></span>
        <span></span>
      </button>
      <nav className={`main-nav${isMenuOpen ? " is-open" : ""}`} data-nav>
        <a href="#top" onClick={onNavAction}>Головна</a>
        <a href="#products" onClick={onNavAction}>Каталог</a>
        <NavPlaceholder onCloseMenu={onNavAction}>Акції</NavPlaceholder>
        <NavPlaceholder onCloseMenu={onNavAction}>Обране</NavPlaceholder>
      </nav>
    </header>
  );
}

const HERO_SWIPE_MIN_PX = 48;
const HERO_AUTOPLAY_MS = 5000;
const HERO_AUTOPLAY_PAUSE_MS = 6000;

function Hero({ heroIndex, onHeroChange }) {
  const touchStartRef = useRef(null);
  const pauseAutoplayRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (pauseAutoplayRef.current) {
        return;
      }
      onHeroChange((index) => (index + 1) % heroSlides.length);
    }, HERO_AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [onHeroChange]);

  function pauseAutoplay() {
    pauseAutoplayRef.current = true;
    window.setTimeout(() => {
      pauseAutoplayRef.current = false;
    }, HERO_AUTOPLAY_PAUSE_MS);
  }

  function goToSlide(index) {
    pauseAutoplay();
    onHeroChange(index);
  }

  function shiftSlide(delta) {
    pauseAutoplay();
    onHeroChange((index) => (index + delta + heroSlides.length) % heroSlides.length);
  }

  function handleHeroTouchStart(event) {
    const touch = event.touches[0];
    if (!touch) {
      return;
    }
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleHeroTouchEnd(event) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start) {
      return;
    }

    const touch = event.changedTouches[0];
    if (!touch) {
      return;
    }

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < HERO_SWIPE_MIN_PX || Math.abs(deltaX) < Math.abs(deltaY) * 1.15) {
      return;
    }

    shiftSlide(deltaX < 0 ? 1 : -1);
  }

  return (
    <section className="hero hero--poster" aria-label="Акції Coffee Point">
      <div
        className="hero-slider hero-slider--swipeable"
        data-hero-slider
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        {heroSlides.map((slide, index) => (
          <article
            className={`hero-slide hero-slide-poster${index === heroIndex ? " is-active" : ""}`}
            data-accent={slide.accent}
            key={slide.id}
          >
            <img
              className="hero-poster-image"
              src={slide.poster}
              alt={slide.alt}
              loading={index === 0 ? "eager" : "lazy"}
              decoding="async"
            />
          </article>
        ))}
        <div className="hero-controls" aria-label="Керування банером">
          <button type="button" aria-label="Попередній слайд" onClick={() => shiftSlide(-1)}>‹</button>
          <div className="hero-dots" data-hero-dots>
            {heroSlides.map((slide, index) => (
              <button
                className={`hero-dot${index === heroIndex ? " is-active" : ""}`}
                type="button"
                aria-label={`Показати слайд ${index + 1}`}
                key={`${slide.id}-dot`}
                onClick={() => goToSlide(index)}
              ></button>
            ))}
          </div>
          <button type="button" aria-label="Наступний слайд" onClick={() => shiftSlide(1)}>›</button>
        </div>
      </div>
    </section>
  );
}

function CategoryTabs({ activeCategoryIndex, onCategoryChange }) {
  return (
    <div className="category-tabs" role="tablist" aria-label="Розділи товарів" data-category-tabs>
      {categories.map((category, index) => (
        <button
          className="category-tab"
          type="button"
          role="tab"
          aria-selected={index === activeCategoryIndex}
          key={category.id}
          onClick={() => onCategoryChange(index)}
        >
          {category.title}
        </button>
      ))}
    </div>
  );
}

function CategoryOverview({ category, activeProduct }) {
  const orbitProduct = activeProduct ?? category.visual;

  return (
    <div className="category-overview">
      <div className="category-copy">
        <span className="eyebrow">{category.kicker}</span>
        <h3>{category.title}</h3>
        <p>{category.description}</p>
      </div>
      <div className="category-visual" aria-hidden="true">
        <div className="product-orbit">
          <div className="orbit-ring"></div>
          {orbitProduct.image ? (
            <div
              className={`orbit-product has-pack-image ${packSizeClass(orbitProduct)}`.trim()}
              data-shape={orbitProduct.shape}
            >
              <img className="product-pack-image" src={orbitProduct.image} alt="" />
            </div>
          ) : (
            <div className="orbit-product" data-shape={category.visual.shape}>
              <ProductLabel value={category.visual.label} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const PRODUCT_GRID_ROWS = 3;
const PRODUCT_GRID_COLS = 4;
const PRODUCT_GRID_SIZE = PRODUCT_GRID_ROWS * PRODUCT_GRID_COLS;
const PRODUCT_GRID_BASE_COUNT = 3;

function buildGridProducts(products) {
  const base = products.slice(0, PRODUCT_GRID_BASE_COUNT);
  return Array.from({ length: PRODUCT_GRID_SIZE }, (_, index) => ({
    ...base[index % PRODUCT_GRID_BASE_COUNT],
    gridKey: `${index}-${base[index % PRODUCT_GRID_BASE_COUNT].name}`,
  }));
}

function ProductGrid({ activeCategoryIndex, hoveredProductIndex, onProductHover, onAddToCart }) {
  const category = categories[activeCategoryIndex];
  const gridProducts = useMemo(() => buildGridProducts(category.products), [category.products]);
  const rowRefs = useRef([]);

  useEffect(() => {
    const rows = rowRefs.current.filter(Boolean);
    if (!rows.length) {
      return undefined;
    }

    const mobileQuery = window.matchMedia("(max-width: 760px)");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" },
    );

    const observeTargets = () => {
      observer.disconnect();
      rows.forEach((row) => row.classList.remove("is-visible"));

      if (mobileQuery.matches) {
        rows.forEach((row) => {
          row.querySelectorAll(".product-card").forEach((card) => {
            card.classList.remove("is-visible");
            observer.observe(card);
          });
        });
        return;
      }

      rows.forEach((row) => {
        row.querySelectorAll(".product-card").forEach((card) => card.classList.remove("is-visible"));
        observer.observe(row);
      });
    };

    observeTargets();
    mobileQuery.addEventListener("change", observeTargets);
    return () => {
      mobileQuery.removeEventListener("change", observeTargets);
      observer.disconnect();
    };
  }, [activeCategoryIndex, gridProducts]);

  return (
    <div className="product-showcase">
      <div className="product-heading">
        <span className="eyebrow">Детальний вибір</span>
      </div>
      <div className="product-grid product-grid--catalog" data-product-grid aria-live="polite">
        {Array.from({ length: PRODUCT_GRID_ROWS }, (_, rowIndex) => (
          <div
            className="product-grid-row"
            key={`${category.id}-row-${rowIndex}`}
            ref={(element) => {
              rowRefs.current[rowIndex] = element;
            }}
          >
            {gridProducts
              .slice(rowIndex * PRODUCT_GRID_COLS, rowIndex * PRODUCT_GRID_COLS + PRODUCT_GRID_COLS)
              .map((product, columnIndex) => {
                const gridIndex = rowIndex * PRODUCT_GRID_COLS + columnIndex;
                const productIndex = gridIndex % PRODUCT_GRID_BASE_COUNT;

                return (
                  <article
                    className="product-card"
                    data-grid-index={gridIndex}
                    data-product-index={productIndex}
                    key={`${category.id}-${product.gridKey}`}
                    onMouseEnter={() => onProductHover(productIndex)}
                    onMouseLeave={() => onProductHover(null)}
                    onFocus={() => onProductHover(productIndex)}
                    onBlur={() => onProductHover(null)}
                  >
                    <div className="product-card-top" aria-hidden="true"></div>
                    <div className="product-card-bottom">
                      <ProductVisual product={product} className="product-image product-card-pack" />
                      <div className="product-card-copy">
                        <h4>{product.name}</h4>
                        <p>{product.taste}</p>
                        <span className="product-card-meta">{product.weight}</span>
                      </div>
                      <div className="product-card-actions">
                        <span className="product-card-price">{formatCardPrice(product.price)}</span>
                        <button
                          className="buy-button buy-button--card"
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            onProductHover(null);
                            onAddToCart(activeCategoryIndex, productIndex);
                            event.currentTarget.blur();
                          }}
                        >
                          Купити
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}

function Categories({
  activeCategoryIndex,
  hoveredProductIndex,
  onCategoryChange,
  onProductHover,
  onAddToCart,
}) {
  const category = categories[activeCategoryIndex];
  const overviewProduct =
    hoveredProductIndex != null ? category.products[hoveredProductIndex] : null;

  return (
    <section className="categories" id="products">
      <CategoryTabs activeCategoryIndex={activeCategoryIndex} onCategoryChange={onCategoryChange} />
      <CategoryOverview category={category} activeProduct={overviewProduct} />
      <ProductGrid
        activeCategoryIndex={activeCategoryIndex}
        hoveredProductIndex={hoveredProductIndex}
        onProductHover={onProductHover}
        onAddToCart={onAddToCart}
      />
    </section>
  );
}

function Steps() {
  return (
    <section className="steps" id="how-it-works">
      <div className="section-heading">
        <span className="eyebrow">Просто замовити</span>
        <h2>ОБИРАЙ - СПЛАЧУЙ - СМАКУЙ</h2>
        <p>
          Купуйте у нас, якщо хочете швидко отримати зрозумілий вибір, стабільну якість
          та підтримку на кожному кроці.
        </p>
      </div>
      <div className="step-grid">
        <article className="step-card">
          <span className="step-number">01</span>
          <h3>Обирай</h3>
          <p>Знайдіть категорію, смак і формат фасування під свій сценарій.</p>
          <span className="step-arrow" aria-hidden="true">→</span>
        </article>
        <article className="step-card">
          <span className="step-number">02</span>
          <h3>Сплачуй</h3>
          <p>Підтвердьте замовлення та отримайте швидке погодження деталей.</p>
          <span className="step-arrow" aria-hidden="true">→</span>
        </article>
        <article className="step-card">
          <span className="step-number">03</span>
          <h3>Смакуй</h3>
          <p>Насолоджуйтесь кавою вдома, в офісі або пригощайте гостей бізнесу.</p>
        </article>
      </div>
    </section>
  );
}

function Wholesale() {
  return (
    <section className="wholesale" id="wholesale">
      <div className="wholesale-copy">
        <span className="eyebrow">Співпраця</span>
        <h2>Оптові поставки для бізнесу</h2>
        <p>
          Працюємо з офісами, магазинами, кав'ярнями та партнерами, яким потрібні
          регулярні партії кави. Підберемо асортимент, пакування та умови під ваші
          задачі.
        </p>
        <div className="messenger-buttons" aria-label="Зв'язатися">
          <a href="tel:+380000000000">Телефон</a>
          <a href="mailto:hello@coffee-point.ua">Email</a>
          <a href="#contacts">Контакти</a>
        </div>
      </div>
      <div className="wholesale-art" aria-hidden="true">
        <span className="bag">COFFEE<br />POINT</span>
        <span className="dark-cup">CP</span>
        <span className="bean bean-1"></span>
        <span className="bean bean-2"></span>
        <span className="bean bean-3"></span>
        <span className="bean bean-4"></span>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="footer" id="contacts">
      <div className="footer-brand">
        <a className="logo footer-logo" href="#top">
          <span className="logo-mark">CP</span>
          <span>Coffee Point</span>
        </a>
        <p>
          Свіжа кава для дому, офісу та бізнесу. Допомагаємо обрати формат, який
          стабільно смакує саме вам.
        </p>
      </div>
      <div>
        <h3>Меню</h3>
        <a href="#products">Товари</a>
        <a href="#how-it-works">Як купити</a>
        <a href="#wholesale">Опт</a>
      </div>
      <div>
        <h3>Наші дані</h3>
        <p>м. Київ, Україна</p>
        <p>+38 (000) 000-00-00</p>
        <p>hello@coffee-point.ua</p>
      </div>
      <div className="footer-bottom">© 2026 Coffee Point. Усі права захищені.</div>
    </footer>
  );
}

function CartLineItem({ item, onIncrement, onDecrement }) {
  const category = categories[item.categoryIndex];
  const product = category.products[item.productIndex];
  const lineTotal = parseProductPrice(product.price) * item.quantity;

  return (
    <li className="cart-line">
      <ProductVisual product={product} className="cart-line-image" />
      <div className="cart-line-body">
        <span className="cart-line-category">{category.title}</span>
        <h3 className="cart-line-title">{product.name}</h3>
        <p className="cart-line-taste">{product.taste}</p>
        <div className="cart-line-footer">
          <div className="cart-qty" aria-label="Кількість">
            <button type="button" aria-label="Зменшити" onClick={() => onDecrement(item.id)}>−</button>
            <span>{item.quantity}</span>
            <button type="button" aria-label="Збільшити" onClick={() => onIncrement(item.id)}>+</button>
          </div>
          <strong className="cart-line-price">{lineTotal} ₴</strong>
        </div>
      </div>
    </li>
  );
}

function CartSheetHeader({ titleId, onClose }) {
  return (
    <div className="cart-drawer-header">
      <div>
        <span className="cart-eyebrow">Ваш вибір</span>
        <h2 id={titleId}>Кошик</h2>
      </div>
      <button
        className="cart-close"
        type="button"
        aria-label="Закрити кошик"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={onClose}
      >
        ×
      </button>
    </div>
  );
}

function CartContents({ cartItems, onIncrement, onDecrement, onClearCart, onCheckout }) {
  const total = useMemo(
    () =>
      cartItems.reduce((sum, item) => {
        const product = categories[item.categoryIndex].products[item.productIndex];
        return sum + parseProductPrice(product.price) * item.quantity;
      }, 0),
    [cartItems],
  );

  return (
    <div className="cart-sheet-body">
      {cartItems.length === 0 ? (
        <p className="cart-empty">Додайте товар кнопкою «Купити»</p>
      ) : (
        <>
          <ul className="cart-items">
            {cartItems.map((item) => (
              <CartLineItem
                key={item.id}
                item={item}
                onIncrement={onIncrement}
                onDecrement={onDecrement}
              />
            ))}
          </ul>
          <div className="cart-summary">
            <div className="cart-total">
              <span>Разом</span>
              <strong>{total} ₴</strong>
            </div>
            <button className="cart-clear" type="button" onClick={onClearCart}>
              Очистити кошик
            </button>
            <button className="cart-checkout" type="button" onClick={onCheckout}>
              Оформити замовлення
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const MOBILE_CART_MQ = "(max-width: 760px)";
const MOBILE_MENU_MQ = "(max-width: 900px)";

function lockBodyScroll(savedY) {
  const { style: bodyStyle } = document.body;
  bodyStyle.position = "fixed";
  bodyStyle.top = `-${savedY}px`;
  bodyStyle.left = "0";
  bodyStyle.right = "0";
  bodyStyle.width = "100%";
  bodyStyle.overflow = "hidden";
  document.documentElement.classList.add("scroll-locked");
  document.documentElement.style.overflow = "hidden";
}

function unlockBodyScroll(savedY) {
  const { style: bodyStyle } = document.body;
  bodyStyle.position = "";
  bodyStyle.top = "";
  bodyStyle.left = "";
  bodyStyle.right = "";
  bodyStyle.width = "";
  bodyStyle.overflow = "";
  document.documentElement.classList.remove("scroll-locked");
  document.documentElement.style.overflow = "";

  const htmlStyle = document.documentElement.style;
  const previousScrollBehavior = htmlStyle.scrollBehavior;
  htmlStyle.scrollBehavior = "auto";
  window.scrollTo({ top: savedY, left: 0, behavior: "instant" });
  htmlStyle.scrollBehavior = previousScrollBehavior;
}

function isScrollableCartTarget(target) {
  if (!(target instanceof Element)) {
    return false;
  }

  const scrollable = target.closest(".cart-items, .cart-empty");
  return Boolean(scrollable && scrollable.scrollHeight > scrollable.clientHeight + 1);
}

function CartSheet({ isOpen, cartItems, onIncrement, onDecrement, onClearCart, onClose }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ y: null, expandedAtStart: false, time: 0 });
  const dragZoneRef = useRef(null);
  const sheetRef = useRef(null);

  const CLOSE_THRESHOLD = 96;
  const COLLAPSE_THRESHOLD = 72;
  const EXPAND_THRESHOLD = 56;
  const TAP_THRESHOLD = 10;
  const CLOSE_VELOCITY = 0.55;
  const EXPAND_VELOCITY = 0.45;

  useEffect(() => {
    if (!isOpen) {
      setIsExpanded(false);
      setDragOffset(0);
      setIsDragging(false);
      dragStart.current = { y: null, expandedAtStart: false, time: 0 };
    }
  }, [isOpen]);

  function isMobileSheet() {
    return window.matchMedia(MOBILE_CART_MQ).matches;
  }

  function resetDrag() {
    dragStart.current = { y: null, expandedAtStart: false, time: 0 };
    setIsDragging(false);
  }

  function snapSheetBack() {
    setIsDragging(false);
    setDragOffset(0);
    resetDrag();
  }

  function animateSheetClose() {
    const distance = sheetRef.current?.getBoundingClientRect().height ?? window.innerHeight;
    setIsDragging(false);
    setDragOffset(distance);
    window.setTimeout(() => {
      setDragOffset(0);
      onClose();
      resetDrag();
    }, 280);
  }

  function updateDragOffset(pullDelta) {
    if (pullDelta >= 0) {
      setDragOffset(pullDelta);
      return;
    }

    setDragOffset(pullDelta * 0.22);
  }

  function finishDrag(clientY, timeStamp) {
    if (dragStart.current.y == null) {
      return;
    }

    const pullDelta = clientY - dragStart.current.y;
    const elapsed = Math.max(timeStamp - dragStart.current.time, 1);
    const velocity = pullDelta / elapsed;
    const { expandedAtStart } = dragStart.current;

    if (Math.abs(pullDelta) < TAP_THRESHOLD) {
      setIsExpanded((value) => !value);
      snapSheetBack();
      return;
    }

    if (!expandedAtStart) {
      if (pullDelta > CLOSE_THRESHOLD || velocity > CLOSE_VELOCITY) {
        animateSheetClose();
        return;
      }

      if (pullDelta < -EXPAND_THRESHOLD || velocity < -EXPAND_VELOCITY) {
        setIsExpanded(true);
        snapSheetBack();
        return;
      }

      snapSheetBack();
      return;
    }

    if (pullDelta > COLLAPSE_THRESHOLD || velocity > CLOSE_VELOCITY) {
      setIsExpanded(false);
      snapSheetBack();
      return;
    }

    snapSheetBack();
  }

  function handleDragZonePointerDown(event) {
    if (!isMobileSheet()) {
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    setIsDragging(true);
    dragStart.current = { y: event.clientY, expandedAtStart: isExpanded, time: event.timeStamp };
    dragZoneRef.current?.setPointerCapture(event.pointerId);
  }

  function handleDragZonePointerMove(event) {
    if (!isMobileSheet() || dragStart.current.y == null) {
      return;
    }

    event.preventDefault();

    const pullDelta = event.clientY - dragStart.current.y;

    if (dragStart.current.expandedAtStart) {
      updateDragOffset(Math.max(0, pullDelta));
      return;
    }

    updateDragOffset(pullDelta);
  }

  function handleDragZonePointerEnd(event) {
    if (!isMobileSheet()) {
      return;
    }

    event.preventDefault();
    finishDrag(event.clientY, event.timeStamp);

    if (dragZoneRef.current?.hasPointerCapture(event.pointerId)) {
      dragZoneRef.current.releasePointerCapture(event.pointerId);
    }
  }

  function handleCheckout() {
    onClose();
    window.setTimeout(() => {
      document.getElementById("contacts")?.scrollIntoView({ behavior: "smooth" });
    }, 280);
  }

  const dragZoneLabel = isExpanded
    ? "Потягніть вниз, щоб згорнути кошик"
    : "Потягніть вгору — на весь екран, вниз — закрити";

  return (
    <section
      ref={sheetRef}
      className={`cart-sheet${isExpanded ? " is-expanded" : " is-peek"}${isOpen ? " is-open" : ""}${
        isDragging ? " is-dragging" : ""
      }`}
      style={{ "--sheet-drag-y": `${dragOffset}px` }}
      aria-hidden={!isOpen}
      aria-labelledby="cart-title-sheet"
      data-cart-sheet
    >
      <div
        ref={dragZoneRef}
        className="cart-sheet-drag-zone"
        aria-label={dragZoneLabel}
        onPointerDown={handleDragZonePointerDown}
        onPointerMove={handleDragZonePointerMove}
        onPointerUp={handleDragZonePointerEnd}
        onPointerCancel={handleDragZonePointerEnd}
      >
        <span className="cart-sheet-handle" aria-hidden="true"></span>
        <CartSheetHeader titleId="cart-title-sheet" onClose={onClose} />
      </div>
      <CartContents
        cartItems={cartItems}
        onIncrement={onIncrement}
        onDecrement={onDecrement}
        onClearCart={onClearCart}
        onCheckout={handleCheckout}
      />
    </section>
  );
}

function CartFab({ isVisible, cartJustAdded, totalItems, onOpen }) {
  if (!isVisible) {
    return null;
  }

  return (
    <button
      className={`cart-fab${cartJustAdded ? " is-just-added" : ""}`}
      type="button"
      aria-label="Відкрити кошик"
      onClick={onOpen}
    >
      <span className="cart-fab-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" focusable="false">
          <path d="M7 8h12l-1.2 7.2a2 2 0 0 1-2 1.7H9.1a2 2 0 0 1-2-1.7L5.8 5.8H3.6" />
          <path d="M9 8a3 3 0 0 1 6 0" />
          <circle cx="9.5" cy="20" r="1" />
          <circle cx="16.5" cy="20" r="1" />
        </svg>
      </span>
      <span className="cart-fab-badge" aria-live="polite">
        {cartJustAdded ? (
          <svg className="cart-fab-check" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M5 13l4 4L19 7" />
          </svg>
        ) : (
          totalItems
        )}
      </span>
    </button>
  );
}

function MenuScrim({ isOpen, onClose }) {
  return (
    <button
      className="menu-scrim"
      type="button"
      aria-label="Закрити меню"
      aria-hidden={!isOpen}
      onClick={onClose}
    ></button>
  );
}

function CartScrim({ isOpen, onClose }) {
  return (
    <button
      className="cart-scrim"
      type="button"
      aria-label="Закрити кошик"
      aria-hidden={!isOpen}
      onClick={onClose}
    ></button>
  );
}

export default function App() {
  const [isFloating, setIsFloating] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [cartJustAdded, setCartJustAdded] = useState(false);
  const [heroIndex, setHeroIndex] = useState(0);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState(0);
  const [hoveredProductIndex, setHoveredProductIndex] = useState(null);
  const scrollLockYRef = useRef(null);

  const totalCartItems = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems],
  );

  const bodyClassName = useMemo(() => {
    const classes = [];
    if (isMenuOpen) classes.push("menu-open");
    if (isCartOpen) classes.push("cart-open");
    if (totalCartItems > 0) classes.push("has-cart-fab");
    return classes.join(" ");
  }, [isCartOpen, isMenuOpen, totalCartItems]);

  useEffect(() => {
    document.body.className = bodyClassName;
    return () => {
      document.body.className = "";
    };
  }, [bodyClassName]);

  useEffect(() => {
    const shouldLockScroll = isCartOpen || isMenuOpen;

    if (shouldLockScroll) {
      if (scrollLockYRef.current === null) {
        scrollLockYRef.current = window.scrollY;
      }
      lockBodyScroll(scrollLockYRef.current);
      return undefined;
    }

    if (scrollLockYRef.current !== null) {
      const savedY = scrollLockYRef.current;
      scrollLockYRef.current = null;
      unlockBodyScroll(savedY);
    }

    return undefined;
  }, [isCartOpen, isMenuOpen]);

  useEffect(() => {
    if (!isCartOpen || !window.matchMedia(MOBILE_CART_MQ).matches) {
      return undefined;
    }

    const blockBackgroundScroll = (event) => {
      if (isScrollableCartTarget(event.target)) {
        return;
      }
      event.preventDefault();
    };

    document.addEventListener("touchmove", blockBackgroundScroll, { passive: false });
    return () => document.removeEventListener("touchmove", blockBackgroundScroll);
  }, [isCartOpen]);

  useEffect(() => {
    const updateHeader = () => setIsFloating(window.scrollY > 20);
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 900) {
        setIsMenuOpen(false);
      }
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (!cartJustAdded) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCartJustAdded(false), 750);
    return () => window.clearTimeout(timer);
  }, [cartJustAdded]);

  useEffect(() => {
    const handleKeydown = (event) => {
      if (event.key === "Escape") {
        setIsCartOpen(false);
        setIsMenuOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, []);

  function closeMenuIfMobile() {
    if (window.matchMedia(MOBILE_MENU_MQ).matches) {
      setIsMenuOpen(false);
    }
  }

  function toggleMenu() {
    setIsMenuOpen((value) => !value);
  }

  function handleCategoryChange(index) {
    setActiveCategoryIndex(index);
    setHoveredProductIndex(null);
  }

  function openCart() {
    setIsMenuOpen(false);
    setIsCartOpen(true);
  }

  function addToCart(categoryIndex, productIndex) {
    const id = cartItemId(categoryIndex, productIndex);
    setCartItems((items) => {
      const existing = items.find((item) => item.id === id);
      if (existing) {
        return items.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...items, { id, categoryIndex, productIndex, quantity: 1 }];
    });
    setActiveCategoryIndex(categoryIndex);
    setHoveredProductIndex(null);
    setCartJustAdded(true);
  }

  function incrementCartItem(id) {
    setCartItems((items) =>
      items.map((item) => (item.id === id ? { ...item, quantity: item.quantity + 1 } : item)),
    );
  }

  function decrementCartItem(id) {
    setCartItems((items) =>
      items
        .map((item) => (item.id === id ? { ...item, quantity: item.quantity - 1 } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  function clearCart() {
    setCartItems([]);
    setCartJustAdded(false);
  }

  return (
    <>
      <MenuScrim isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      <CartScrim isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <CartFab
        isVisible={totalCartItems > 0}
        cartJustAdded={cartJustAdded}
        totalItems={totalCartItems}
        onOpen={openCart}
      />
      <CartSheet
        isOpen={isCartOpen}
        cartItems={cartItems}
        onIncrement={incrementCartItem}
        onDecrement={decrementCartItem}
        onClearCart={clearCart}
        onClose={() => setIsCartOpen(false)}
      />
      <main id="top">
        <div className="hero-shell">
          <Header
            isFloating={isFloating}
            isMenuOpen={isMenuOpen}
            onToggleMenu={toggleMenu}
            onCloseMenu={closeMenuIfMobile}
            onNavAction={closeMenuIfMobile}
          />
          <Hero heroIndex={heroIndex} onHeroChange={setHeroIndex} />
        </div>
        <Categories
          activeCategoryIndex={activeCategoryIndex}
          hoveredProductIndex={hoveredProductIndex}
          onCategoryChange={handleCategoryChange}
          onProductHover={setHoveredProductIndex}
          onAddToCart={addToCart}
        />
        <Steps />
        <Wholesale />
      </main>
      <Footer />
    </>
  );
}
