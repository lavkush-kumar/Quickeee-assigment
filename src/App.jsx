
import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, ArrowRight, Check, CheckCircle2, ChevronDown,
  ChevronRight, Heart, Minus, Plus, Search, ShoppingBag,
  SlidersHorizontal, Trash2, Truck, X, Zap, ShieldCheck,
  CreditCard, Smartphone, Building2, Banknote, Copy,
  RotateCcw, Download, Share2, Package, Sparkles
} from "lucide-react";
import { products, coupons, money } from "./data";
import "./styles.css";

const sizes = ["UK 6", "UK 7", "UK 8", "UK 9", "UK 10", "UK 11"];

const banks = [
  "HDFC Bank", "State Bank of India", "ICICI Bank",
  "Axis Bank", "Kotak Mahindra Bank", "Punjab National Bank",
  "Bank of Baroda", "Canara Bank", "Union Bank of India",
  "IDFC First Bank", "IndusInd Bank", "Yes Bank"
];

const initialAddress = {
  name: "Aarav Sharma",
  phone: "98765 43210",
  line: "House 24, Model Town",
  city: "Phagwara",
  state: "Punjab",
  pin: "144401"
};

const steps = ["Shop", "Bag", "Offers", "Checkout"];

function App() {
  const [screen, setScreen] = useState("shop");

  const [bag, setBag] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quickeee-bag")) || [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("quickeee-wishlist")) || [];
    } catch {
      return [];
    }
  });

  const [coupon, setCoupon] = useState(null);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("featured");
  const [sizeChoice, setSizeChoice] = useState({});
  const [adding, setAdding] = useState(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponError, setCouponError] = useState("");
  const [expandedCoupon, setExpandedCoupon] = useState(null);

  const [loading, setLoading] = useState(true);
  const [undoItem, setUndoItem] = useState(null);

  const [address, setAddress] = useState(initialAddress);
  const [addresses, setAddresses] = useState([initialAddress]);
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressErrors, setAddressErrors] = useState({});
  const [payment, setPayment] = useState("upi");
  const [upiApp, setUpiApp] = useState("Google Pay");
  const [upiId, setUpiId] = useState("");
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bank, setBank] = useState("HDFC Bank");
  const [deliverySlot, setDeliverySlot] = useState("Standard delivery");
  const [processing, setProcessing] = useState(false);
  const [order, setOrder] = useState(null);
  const [paymentError, setPaymentError] = useState("");

  useEffect(() => {
    localStorage.setItem("quickeee-bag", JSON.stringify(bag));
  }, [bag]);

  useEffect(() => {
    localStorage.setItem("quickeee-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);

  // Demo skeleton loading.
  useEffect(() => {
    if (screen !== "shop") return;
    setLoading(true);
    const timer = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(timer);
  }, [screen]);

  const subtotal = bag.reduce(
    (sum, item) => sum + item.price * item.qty, 0
  );

  const mrpTotal = bag.reduce(
    (sum, item) => sum + item.mrp * item.qty, 0
  );

  const productSavings = mrpTotal - subtotal;

  const couponDiscount = coupon
    ? Math.min(
        coupon.type === "flat"
          ? coupon.value
          : Math.round(subtotal * coupon.value / 100),
        coupon.cap || Infinity,
        subtotal
      )
    : 0;

  const delivery =
    subtotal === 0 || subtotal - couponDiscount >= 999 ? 0 : 49;

  const total = Math.max(
    0,
    subtotal - couponDiscount + delivery
  );

  const count = bag.reduce((sum, item) => sum + item.qty, 0);

  const visibleProducts = useMemo(() => {
    let list = products.filter(product => {
      const matchesCategory =
        category === "All" || product.category === category;

      const searchText =
        `${product.brand} ${product.name} ${product.color}`.toLowerCase();

      return matchesCategory &&
        searchText.includes(query.toLowerCase());
    });

    if (sort === "low") {
      list.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      list.sort((a, b) => b.price - a.price);
    }

    if (sort === "discount") {
      list.sort((a, b) => b.discount - a.discount);
    }

    return list;
  }, [category, query, sort]);

  const availableCoupons = coupons.filter(c => subtotal >= c.min);
  const unavailableCoupons = coupons.filter(c => subtotal < c.min);

  const bestCoupon = availableCoupons.reduce((best, current) => {
    const saving = c => c.type === "flat"
      ? c.value
      : Math.min(
          Math.round(subtotal * c.value / 100),
          c.cap || Infinity
        );

    if (!best || saving(current) > saving(best)) return current;
    return best;
  }, null);

  const go = next => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const getVariant = product =>
    sizeChoice[product.id] ||
    (product.category === "Sneakers" ? "" : "One size");

  const addToBag = product => {
    const variant = getVariant(product);

    if (!variant) {
      setAdding(product.id);
      return;
    }

    setBag(current => {
      const found = current.find(
        item => item.id === product.id && item.size === variant
      );

      if (found) {
        return current.map(item =>
          item.id === product.id && item.size === variant
            ? { ...item, qty: item.qty + 1 }
            : item
        );
      }

      return [...current, { ...product, size: variant, qty: 1 }];
    });

    setAdding(null);
  };

  const updateQty = (id, size, delta) => {
    setBag(current =>
      current
        .map(item =>
          item.id === id && item.size === size
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter(item => item.qty > 0)
    );
  };

  const removeItem = (id, size) => {
    const item = bag.find(
      product => product.id === id && product.size === size
    );

    if (!item) return;

    setUndoItem(item);
    setBag(current =>
      current.filter(
        product => !(product.id === id && product.size === size)
      )
    );
  };

  const undoRemove = () => {
    if (!undoItem) return;

    setBag(current => {
      const found = current.find(
        item =>
          item.id === undoItem.id && item.size === undoItem.size
      );

      if (found) {
        return current.map(item =>
          item.id === undoItem.id && item.size === undoItem.size
            ? { ...item, qty: item.qty + undoItem.qty }
            : item
        );
      }

      return [...current, undoItem];
    });

    setUndoItem(null);
  };

  const changeVariant = (id, oldSize, newSize) => {
    if (oldSize === newSize) return;

    setBag(current => {
      const selected = current.find(
        item => item.id === id && item.size === oldSize
      );

      if (!selected) return current;

      const existing = current.find(
        item => item.id === id && item.size === newSize
      );

      const withoutOld = current.filter(
        item => !(item.id === id && item.size === oldSize)
      );

      if (existing) {
        return withoutOld.map(item =>
          item.id === id && item.size === newSize
            ? { ...item, qty: item.qty + selected.qty }
            : item
        );
      }

      return [...withoutOld, { ...selected, size: newSize }];
    });
  };

  const moveToWishlist = item => {
    setWishlist(current =>
      current.some(product => product.id === item.id)
        ? current
        : [...current, products.find(p => p.id === item.id) || item]
    );

    removeItem(item.id, item.size);
  };

  const toggleWishlist = product => {
    setWishlist(current =>
      current.some(item => item.id === product.id)
        ? current.filter(item => item.id !== product.id)
        : [...current, product]
    );
  };

  const applyCoupon = code => {
    const selected = coupons.find(
      item => item.code.toLowerCase() === code.trim().toLowerCase()
    );

    if (!selected) {
      setCouponError("Invalid coupon code. Please check and try again.");
      return;
    }

    if (subtotal < selected.min) {
      setCouponError(
        `Add ${money(selected.min - subtotal)} more to unlock this offer.`
      );
      return;
    }

    setCoupon(selected);
    setCouponError("");
    setCouponInput("");
    go("bag");
  };

  const copyCoupon = async code => {
    try {
      await navigator.clipboard.writeText(code);
      setCouponInput(code);
      setCouponError("");
    } catch {
      setCouponInput(code);
      setCouponError("Code selected. Copy it from the input field.");
    }
  };

  // UPI validation and mock failure path.
  const validUPI = /^[\w.-]+@[\w.-]+$/.test(upiId.trim());

  const cardDigits = cardNumber.replace(/\s/g, "");

  const cardNetwork = (() => {
    if (/^4/.test(cardDigits)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(cardDigits)) return "Mastercard";
    if (/^(60|65|81|82|508)/.test(cardDigits)) return "RuPay";
    return cardDigits.length >= 2 ? "Card" : "";
  })();

  const validExpiry = (() => {
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return false;

    const [month, year] = expiry.split("/").map(Number);
    const now = new Date();
    const currentYear = now.getFullYear() % 100;
    const currentMonth = now.getMonth() + 1;

    return year > currentYear ||
      (year === currentYear && month >= currentMonth);
  })();

  const validCard =
    cardName.trim().length > 1 &&
    cardDigits.length === 16 &&
    validExpiry &&
    /^\d{3,4}$/.test(cvv);

  const paymentValid =
    payment === "upi" ? validUPI :
    payment === "card" ? validCard :
    true;

  const validateAddress = () => {
    const errors = {};

    if (address.name.trim().length < 2) {
      errors.name = "Enter your full name.";
    }

    if (!/^[6-9]\d{9}$/.test(address.phone.replace(/\D/g, ""))) {
      errors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (address.line.trim().length < 5) {
      errors.line = "Enter your complete address.";
    }

    if (!address.city.trim()) errors.city = "Enter your city.";
    if (!address.state.trim()) errors.state = "Enter your state.";

    if (!/^\d{6}$/.test(address.pin)) {
      errors.pin = "Enter a valid 6-digit PIN code.";
    }

    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveAddress = () => {
    if (!validateAddress()) return;

    setAddresses(current => {
      const exists = current.some(
        item => item.phone === address.phone &&
          item.line === address.line
      );

      return exists ? current : [...current, address];
    });

    setEditingAddress(false);
  };

  const placeOrder = () => {
    if (processing || bag.length === 0) return;

    if (!validateAddress()) {
      setEditingAddress(true);
      return;
    }

    if (!paymentValid) return;

    setPaymentError("");

    // All payment processing is simulated.
    if (payment === "upi" && upiId.trim().toLowerCase() === "fail@upi") {
      setPaymentError("Payment failed. This is a simulated failure. Please retry.");
      return;
    }

    setProcessing(true);

    setTimeout(() => {
      const newOrder = {
        id: `QK${Date.now().toString().slice(-8)}`,
        amount: total,
        method:
          payment === "upi"
            ? `${upiApp} · ${upiId}`
            : payment === "card"
              ? `${cardNetwork} · •••• ${cardDigits.slice(-4)}`
              : payment === "netbanking"
                ? `Net banking · ${bank}`
                : "Cash on delivery",
        date: new Date().toLocaleString("en-IN", {
          dateStyle: "medium",
          timeStyle: "short"
        }),
        items: [...bag],
        address: { ...address },
        deliverySlot
      };

      setOrder(newOrder);
      setProcessing(false);
      setScreen("success");
      window.scrollTo({ top: 0 });
    }, 1200);
  };

  const startShopping = () => {
    setBag([]);
    setCoupon(null);
    setOrder(null);
    setPaymentError("");
    setScreen("shop");
  };

  const downloadReceipt = () => {
    if (!order) return;

    const receipt = [
      "QUICKEEE - ORDER RECEIPT",
      `Order ID: ${order.id}`,
      `Date: ${order.date}`,
      `Amount: ${money(order.amount)}`,
      `Payment: ${order.method}`,
      "",
      "ITEMS",
      ...order.items.map(
        item => `${item.name} | ${item.size} | Qty ${item.qty} | ${money(item.price * item.qty)}`
      ),
      "",
      `Delivery address: ${order.address.line}, ${order.address.city}, ${order.address.state} ${order.address.pin}`,
      "DEMO ORDER - NO REAL PAYMENT PROCESSED"
    ].join("\n");

    const blob = new Blob([receipt], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `Quickeee-${order.id}-receipt.txt`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const shareReceipt = async () => {
    if (!order) return;

    const text = `Quickeee order ${order.id}\nAmount: ${money(order.amount)}\nPayment: ${order.method}`;

    if (navigator.share) {
      try {
        await navigator.share({ title: "Quickeee receipt", text });
      } catch {
        // User cancelled sharing.
      }
    } else {
      try {
        await navigator.clipboard.writeText(text);
        alert("Receipt details copied.");
      } catch {
        alert(text);
      }
    }
  };

  const footer = (
    <footer>
      Made with <span>♥</span> by Your Name
      <small>QUICKEEE · MOVE DIFFERENT.</small>
    </footer>
  );

  return (
    <div className="app-shell">
      <div className="announcement">
        <Zap size={13} fill="currentColor" />
        FREE SHIPPING ON ORDERS ABOVE ₹999
        <span>·</span> MADE FOR THE EVERYDAY ORIGINAL
      </div>

      <header className="topbar">
        <button className="wordmark" onClick={() => go("shop")}>
          quickeee<span>.</span>
        </button>

        <nav className="desktop-nav">
          <button onClick={() => { setCategory("Sneakers"); go("shop"); }}>SNEAKERS</button>
          <button onClick={() => { setCategory("Apparel"); go("shop"); }}>APPAREL</button>
          <button onClick={() => { setCategory("Accessories"); go("shop"); }}>ACCESSORIES</button>
          <button onClick={() => { setCategory("All"); go("shop"); }}>NEW DROPS <span className="nav-dot">●</span></button>
        </nav>

        <div className="header-actions">
          <button className="icon-btn" onClick={() => go("wishlist")} aria-label="Wishlist">
            <Heart size={19}/>
            <span>{wishlist.length}</span>
          </button>

          <button
            className="icon-btn search-toggle"
            onClick={() => {
              go("shop");
              setTimeout(() => {
                document.getElementById("search-box")?.focus();
              }, 150);
            }}
            aria-label="Search products"
          >
            <Search size={19}/>
          </button>

          <button className="icon-btn bag-trigger" onClick={() => go("bag")} aria-label="Shopping bag">
            <ShoppingBag size={20}/>
            <span>{count}</span>
          </button>
        </div>
      </header>

      <main>
        {screen !== "success" && (
          <div className="progress-wrap">
            {steps.map((step, index) => {
              const keys = ["shop", "bag", "coupons", "checkout"];
              const activeIndex = keys.indexOf(screen);

              return (
                <React.Fragment key={step}>
                  <div className={`progress-step ${index <= activeIndex ? "active" : ""}`}>
                    <b>0{index + 1}</b>
                    <span>{step}</span>
                  </div>
                  {index < 3 && (
                    <div className={`progress-line ${index < activeIndex ? "filled" : ""}`}/>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}

        {screen === "shop" && (
          <section className="page">
            <div className="hero">
              <div className="hero-copy">
                <p className="eyebrow">THE EVERYDAY ROTATION · VOL. 01</p>
                <h1>MOVE<br/><em>DIFFERENT.</em></h1>
                <p className="hero-sub">
                  Good taste doesn't need an introduction.
                  Find your next everyday icon.
                </p>
                <button
                  className="btn btn-light"
                  onClick={() => document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" })}
                >
                  EXPLORE THE DROP <ArrowRight size={16}/>
                </button>
                <div className="hero-index">01 <span>/</span> 03</div>
              </div>

              <div className="hero-visual">
                <img
                  src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1400&q=90"
                  alt="Statement sneaker"
                />
                <div className="hero-sticker">FIND<br/>YOUR<br/>PACE<span>↗</span></div>
                <div className="hero-caption">CURATED FOR THE CULTURE — EST. 2026</div>
              </div>
            </div>

            <div className="ticker">
              <div>LESS HYPE. MORE PERSONALITY. ✳ BUILT FOR YOUR ROTATION. ✳ LESS HYPE. MORE PERSONALITY. ✳</div>
            </div>

            <section id="catalogue" className="catalogue">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">THE GOOD STUFF</p>
                  <h2>Find your <em>pair.</em></h2>
                </div>
                <p className="muted">{visibleProducts.length} PIECES TO MAKE YOURS</p>
              </div>

              <div className="filters">
                <div className="search-field">
                  <Search size={17}/>
                  <input
                    id="search-box"
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search the collection"
                  />
                </div>

                <div className="filter-tabs">
                  {["All", "Sneakers", "Apparel", "Accessories"].map(item => (
                    <button
                      key={item}
                      className={category === item ? "selected" : ""}
                      onClick={() => setCategory(item)}
                    >
                      {item}
                    </button>
                  ))}
                </div>

                <label className="sort-select">
                  <SlidersHorizontal size={16}/>
                  <select value={sort} onChange={e => setSort(e.target.value)}>
                    <option value="featured">Featured</option>
                    <option value="low">Price: low to high</option>
                    <option value="high">Price: high to low</option>
                    <option value="discount">Biggest discount</option>
                  </select>
                  <ChevronDown size={14}/>
                </label>
              </div>

              <div className="product-grid">
                {loading
                  ? Array.from({ length: 8 }).map((_, index) => (
                      <div className="product-card skeleton-card" key={index}>
                        <div className="skeleton skeleton-image"/>
                        <div className="skeleton skeleton-line"/>
                        <div className="skeleton skeleton-line short"/>
                        <div className="skeleton skeleton-line"/>
                      </div>
                    ))
                  : visibleProducts.map(product => (
                      <article className="product-card" key={product.id}>
                        <div
                          className="product-image"
                          onClick={() => setAdding(product.id)}
                        >
                          <img src={product.image} alt={product.name} loading="lazy"/>
                          {product.tag && <span className="product-tag">{product.tag}</span>}

                          <button
                            className={`wish-btn ${wishlist.some(item => item.id === product.id) ? "wished" : ""}`}
                            onClick={e => {
                              e.stopPropagation();
                              toggleWishlist(product);
                            }}
                            aria-label="Toggle wishlist"
                          >
                            <Heart
                              size={17}
                              fill={wishlist.some(item => item.id === product.id) ? "currentColor" : "none"}
                            />
                          </button>

                          <span className="quick-add">QUICK ADD <Plus size={14}/></span>
                        </div>

                        <div className="product-info">
                          <p className="brand">{product.brand}</p>
                          <h3>{product.name}</h3>
                          <p className="color-name">{product.color}</p>

                          <div className="price-line">
                            <b>{money(product.price)}</b>
                            <del>{money(product.mrp)}</del>
                            <span>{product.discount}% OFF</span>
                          </div>
                        </div>

                        {adding === product.id && (
                          <div className="size-picker">
                            <div className="size-head">
                              <b>Choose your size</b>
                              <button onClick={() => setAdding(null)} aria-label="Close">
                                <X size={16}/>
                              </button>
                            </div>

                            <div className="size-options">
                              {(product.category === "Sneakers" ? sizes : ["One size"]).map(size => (
                                <button
                                  key={size}
                                  className={getVariant(product) === size ? "chosen" : ""}
                                  onClick={() => setSizeChoice(current => ({
                                    ...current,
                                    [product.id]: size
                                  }))}
                                >
                                  {size}
                                </button>
                              ))}
                            </div>

                            <button
                              className="btn btn-dark full"
                              onClick={() => addToBag(product)}
                            >
                              ADD TO BAG · {money(product.price)}
                            </button>
                          </div>
                        )}
                      </article>
                    ))
                }
              </div>

              {!loading && visibleProducts.length === 0 && (
                <div className="empty-state">
                  <Search size={30}/>
                  <h3>No matches this time.</h3>
                  <p>Try another search or clear your filters.</p>
                  <button className="text-btn" onClick={() => {
                    setQuery("");
                    setCategory("All");
                  }}>
                    Clear filters
                  </button>
                </div>
              )}
            </section>

            <section className="manifesto">
              <p className="eyebrow">OUR POINT OF VIEW</p>
              <h2>Not here to fit in.<br/><em>Here to feel like you.</em></h2>
              <p>Considered pieces. Everyday comfort. A little bit of edge. That's the whole point.</p>
            </section>
          </section>
        )}

        {screen === "wishlist" && (
          <section className="page narrow-page">
            <div className="page-title">
              <div>
                <p className="eyebrow">YOUR PERSONAL PICKS</p>
                <h1>The <em>wishlist.</em></h1>
              </div>
              <button className="back-link" onClick={() => go("shop")}>
                <ArrowLeft size={16}/> KEEP SHOPPING
              </button>
            </div>

            {wishlist.length === 0 ? (
              <div className="empty-state">
                <Heart size={38}/>
                <h2>Your wishlist is waiting.</h2>
                <p>Save the pieces you love and come back to them later.</p>
                <button className="btn btn-dark" onClick={() => go("shop")}>
                  EXPLORE PRODUCTS <ArrowRight size={16}/>
                </button>
              </div>
            ) : (
              <div className="product-grid">
                {wishlist.map(product => (
                  <article className="product-card" key={product.id}>
                    <div className="product-image">
                      <img src={product.image} alt={product.name}/>
                      <button
                        className="wish-btn wished"
                        onClick={() => toggleWishlist(product)}
                        aria-label="Remove from wishlist"
                      >
                        <Heart size={17} fill="currentColor"/>
                      </button>
                    </div>
                    <div className="product-info">
                      <p className="brand">{product.brand}</p>
                      <h3>{product.name}</h3>
                      <div className="price-line">
                        <b>{money(product.price)}</b>
                        <del>{money(product.mrp)}</del>
                        <span>{product.discount}% OFF</span>
                      </div>
                      <button className="btn btn-dark full" onClick={() => {
                        go("shop");
                        setAdding(product.id);
                      }}>
                        CHOOSE SIZE
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {screen === "bag" && (
          <section className="page narrow-page">
            <div className="page-title">
              <div>
                <p className="eyebrow">YOUR LINEUP</p>
                <h1>The <em>bag.</em></h1>
              </div>
              <button className="back-link" onClick={() => go("shop")}>
                <ArrowLeft size={16}/> KEEP SHOPPING
              </button>
            </div>

            {undoItem && (
              <div className="undo-bar">
                <span>{undoItem.name} removed from your bag.</span>
                <button onClick={undoRemove}><RotateCcw size={14}/> UNDO</button>
                <button onClick={() => setUndoItem(null)} aria-label="Dismiss"><X size={15}/></button>
              </div>
            )}

            {bag.length === 0 ? (
              <div className="empty-state bag-empty">
                <ShoppingBag size={38}/>
                <h2>Your bag is taking a breather.</h2>
                <p>Looks like you haven't found your next favourite yet.</p>
                <button className="btn btn-dark" onClick={() => go("shop")}>
                  EXPLORE THE COLLECTION <ArrowRight size={16}/>
                </button>
              </div>
            ) : (
              <div className="checkout-layout">
                <div className="bag-items">
                  <div className="list-top">
                    <span>{count} ITEMS</span>
                    <span>PRICE</span>
                  </div>

                  {bag.map(item => (
                    <article className="bag-item" key={`${item.id}-${item.size}`}>
                      <img src={item.image} alt={item.name}/>

                      <div className="bag-item-info">
                        <p className="brand">{item.brand}</p>
                        <h3>{item.name}</h3>
                        <p className="color-name">{item.color}</p>

                        <label className="variant-select">
                          Size:
                          <select
                            value={item.size}
                            onChange={e => changeVariant(item.id, item.size, e.target.value)}
                          >
                            {(item.category === "Sneakers" ? sizes : ["One size"]).map(size => (
                              <option key={size}>{size}</option>
                            ))}
                          </select>
                        </label>

                        <div className="qty-control">
                          <button onClick={() => updateQty(item.id, item.size, -1)} aria-label="Decrease quantity">
                            <Minus size={13}/>
                          </button>
                          <span>{item.qty}</span>
                          <button onClick={() => updateQty(item.id, item.size, 1)} aria-label="Increase quantity">
                            <Plus size={13}/>
                          </button>
                        </div>

                        <div className="bag-item-actions">
                          <button className="remove-btn" onClick={() => removeItem(item.id, item.size)}>
                            <Trash2 size={13}/> REMOVE
                          </button>
                          <button className="remove-btn" onClick={() => moveToWishlist(item)}>
                            <Heart size={13}/> SAVE FOR LATER
                          </button>
                        </div>
                      </div>

                      <div className="bag-item-price">
                        <b>{money(item.price * item.qty)}</b>
                        <del>{money(item.mrp * item.qty)}</del>
                      </div>
                    </article>
                  ))}

                  <div className="delivery-note">
                    <Truck size={18}/>
                    <div>
                      <b>
                        {delivery === 0
                          ? "You've unlocked free delivery."
                          : `Add ${money(Math.max(0, 999 - (subtotal - couponDiscount)))} more for free delivery.`}
                      </b>
                      <span>{delivery === 0 ? "Your good stuff is on its way." : "A little more in your bag, and delivery is on us."}</span>
                    </div>
                  </div>

                  <div className="savings-highlight">
                    <Sparkles size={18}/>
                    You're saving <b>{money(productSavings + couponDiscount)}</b> on this order.
                  </div>

                  <button className="coupon-link" onClick={() => go("coupons")}>
                    <span>✳</span>
                    <div>
                      <b>{coupon ? `${coupon.code} applied` : "Have a promo code?"}
                        <small>{coupon ? "Tap to find another offer" : "Find a deal worth adding"}</small>
                      </b>
                    </div>
                    <ChevronRight size={18}/>
                    {coupon && (
                      <span
                        className="remove-coupon"
                        onClick={e => {
                          e.stopPropagation();
                          setCoupon(null);
                        }}
                      >
                        REMOVE
                      </span>
                    )}
                  </button>
                </div>

                <OrderSummary
                  subtotal={subtotal}
                  mrpTotal={mrpTotal}
                  productSavings={productSavings}
                  couponDiscount={couponDiscount}
                  delivery={delivery}
                  total={total}
                  buttonText="CONTINUE TO CHECKOUT"
                  onContinue={() => go("checkout")}
                />
              </div>
            )}
          </section>
        )}

        {screen === "coupons" && (
          <section className="page narrow-page">
            <div className="page-title">
              <div>
                <p className="eyebrow">A BETTER KIND OF DEAL</p>
                <h1>Good things<br/><em>come off.</em></h1>
              </div>
              <button className="back-link" onClick={() => go("bag")}>
                <ArrowLeft size={16}/> BACK TO BAG
              </button>
            </div>

            <div className="coupon-entry">
              <div>
                <p className="eyebrow">GOT A CODE?</p>
                <h3>Make it count.</h3>
              </div>

              <div className="coupon-input-wrap">
                <input
                  value={couponInput}
                  onChange={e => {
                    setCouponInput(e.target.value.toUpperCase());
                    setCouponError("");
                  }}
                  onKeyDown={e => e.key === "Enter" && applyCoupon(couponInput)}
                  placeholder="ENTER CODE"
                />
                <button onClick={() => applyCoupon(couponInput)}>
                  APPLY <ArrowRight size={15}/>
                </button>
              </div>

              {couponError && <p className="form-error">{couponError}</p>}
            </div>

            {bestCoupon && (
              <div className="best-offer">
                <Sparkles size={20}/>
                <div>
                  <b>BEST OFFER FOR YOUR BAG</b>
                  <p>{bestCoupon.code} — {bestCoupon.title}</p>
                </div>
                <button onClick={() => applyCoupon(bestCoupon.code)}>APPLY BEST</button>
              </div>
            )}

            <div className="coupon-section-title">
              <h2>Available offers</h2>
              <span>{availableCoupons.length} UNLOCKED</span>
            </div>

            {availableCoupons.length === 0 && (
              <p className="muted">Add more items to unlock available offers.</p>
            )}

            <div className="coupon-grid">
              {availableCoupons.map(c => (
                <CouponCard
                  key={c.code}
                  coupon={c}
                  expanded={expandedCoupon === c.code}
                  applied={coupon?.code === c.code}
                  onExpand={() => setExpandedCoupon(
                    expandedCoupon === c.code ? null : c.code
                  )}
                  onApply={() => applyCoupon(c.code)}
                  onCopy={() => copyCoupon(c.code)}
                />
              ))}
            </div>

            <div className="coupon-section-title">
              <h2>Not unlocked yet</h2>
              <span>{unavailableCoupons.length} LOCKED</span>
            </div>

            <div className="coupon-grid">
              {unavailableCoupons.map(c => (
                <CouponCard
                  key={c.code}
                  coupon={c}
                  expanded={expandedCoupon === c.code}
                  applied={false}
                  locked
                  onExpand={() => setExpandedCoupon(
                    expandedCoupon === c.code ? null : c.code
                  )}
                  onCopy={() => copyCoupon(c.code)}
                />
              ))}
            </div>
          </section>
        )}

        {screen === "checkout" && (
          <section className="page narrow-page">
            <div className="page-title">
              <div>
                <p className="eyebrow">ALMOST YOURS</p>
                <h1>Check <em>out.</em></h1>
              </div>
              <button className="back-link" onClick={() => go("bag")}>
                <ArrowLeft size={16}/> BACK TO BAG
              </button>
            </div>

            <div className="checkout-layout">
              <div className="checkout-main">
                <section className="form-section">
                  <div className="form-section-heading">
                    <span>01</span>
                    <div>
                      <h2>Delivery address</h2>
                      <p>Where should we send the good stuff?</p>
                    </div>
                    <button className="text-btn" onClick={() => setEditingAddress(!editingAddress)}>
                      {editingAddress ? "CANCEL" : "EDIT / ADD"}
                    </button>
                  </div>

                  {!editingAddress ? (
                    <>
                      <div className="address-card">
                        <div className="address-icon"><Truck size={19}/></div>
                        <div>
                          <b>{address.name} <span className="default-tag">SAVED</span></b>
                          <p>{address.line}, {address.city}, {address.state} – {address.pin}</p>
                          <p>+91 {address.phone}</p>
                        </div>
                        <CheckCircle2 className="address-check" size={19}/>
                      </div>

                      {addresses.length > 1 && (
                        <label className="address-select-label">
                          Choose saved address
                          <select
                            value={addresses.findIndex(a => a.phone === address.phone && a.line === address.line)}
                            onChange={e => setAddress(addresses[Number(e.target.value)])}
                          >
                            {addresses.map((a, index) => (
                              <option value={index} key={`${a.phone}-${index}`}>
                                {a.name} — {a.city}
                              </option>
                            ))}
                          </select>
                        </label>
                      )}
                    </>
                  ) : (
                    <div className="address-form">
                      {[
                        ["name", "Full name"],
                        ["phone", "Phone"],
                        ["line", "Address"],
                        ["city", "City"],
                        ["state", "State"],
                        ["pin", "PIN code"]
                      ].map(([key, label]) => (
                        <label key={key}>
                          {label}
                          <input
                            value={address[key]}
                            onChange={e => setAddress(current => ({
                              ...current,
                              [key]: e.target.value
                            }))}
                          />
                          {addressErrors[key] && (
                            <small className="form-error">{addressErrors[key]}</small>
                          )}
                        </label>
                      ))}

                      <button className="btn btn-dark" onClick={saveAddress}>
                        SAVE ADDRESS
                      </button>
                    </div>
                  )}
                </section>

                <section className="form-section">
                  <div className="form-section-heading">
                    <span>02</span>
                    <div>
                      <h2>Delivery slot</h2>
                      <p>Choose your preferred delivery speed.</p>
                    </div>
                  </div>

                  <div className="delivery-slots">
                    {["Standard delivery", "Priority delivery"].map(slot => (
                      <button
                        key={slot}
                        className={deliverySlot === slot ? "active" : ""}
                        onClick={() => setDeliverySlot(slot)}
                      >
                        <Truck size={17}/>
                        {slot}
                        {deliverySlot === slot && <Check size={15}/>}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="form-section">
                  <div className="form-section-heading">
                    <span>03</span>
                    <div>
                      <h2>Payment method</h2>
                      <p>All payments are simulated for this demo.</p>
                    </div>
                  </div>

                  <div className="payment-options">
                    <button className={payment === "upi" ? "payment-option active" : "payment-option"} onClick={() => setPayment("upi")}>
                      <Smartphone size={19}/><span>UPI</span><small>GPay, PhonePe, Paytm</small><i/>
                    </button>
                    <button className={payment === "card" ? "payment-option active" : "payment-option"} onClick={() => setPayment("card")}>
                      <CreditCard size={19}/><span>Card</span><small>Credit / Debit</small><i/>
                    </button>
                    <button className={payment === "netbanking" ? "payment-option active" : "payment-option"} onClick={() => setPayment("netbanking")}>
                      <Building2 size={19}/><span>Net banking</span><small>Popular banks</small><i/>
                    </button>
                    <button
                      className={payment === "cod" ? "payment-option active" : "payment-option"}
                      disabled={total >= 5000}
                      onClick={() => setPayment("cod")}
                    >
                      <Banknote size={19}/><span>Cash on delivery</span>
                      <small>{total >= 5000 ? "Available below ₹5,000" : "Pay at your door"}</small><i/>
                    </button>
                  </div>

                  <div className="payment-fields">
                    {payment === "upi" && (
                      <>
                        <div className="upi-apps">
                          {["Google Pay", "PhonePe", "Paytm"].map(app => (
                            <button
                              key={app}
                              className={upiApp === app ? "active" : ""}
                              onClick={() => setUpiApp(app)}
                            >
                              {app}
                            </button>
                          ))}
                        </div>
                        <label>
                          UPI ID
                          <input
                            value={upiId}
                            onChange={e => setUpiId(e.target.value)}
                            placeholder="yourname@upi"
                          />
                          <small>Try demo@upi for success or fail@upi for the mock failure.</small>
                          {upiId && !validUPI && (
                            <em className="form-error">Enter a valid UPI ID, e.g. name@bank</em>
                          )}
                        </label>
                      </>
                    )}

                    {payment === "card" && (
                      <>
                        <label>
                          Name on card
                          <input value={cardName} onChange={e => setCardName(e.target.value)} placeholder="Name as printed on card"/>
                        </label>

                        <label>
                          Card number {cardNetwork && <small className="card-network">{cardNetwork}</small>}
                          <input
                            inputMode="numeric"
                            maxLength="19"
                            value={cardNumber}
                            onChange={e => {
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                              setCardNumber(digits.replace(/(.{4})/g, "$1 ").trim());
                            }}
                            placeholder="0000 0000 0000 0000"
                          />
                        </label>

                        <div className="two-fields">
                          <label>
                            Expiry MM/YY
                            <input
                              value={expiry}
                              maxLength="5"
                              onChange={e => {
                                let value = e.target.value.replace(/\D/g, "").slice(0, 4);
                                if (value.length > 2) {
                                  value = value.slice(0, 2) + "/" + value.slice(2);
                                }
                                setExpiry(value);
                              }}
                              placeholder="MM/YY"
                            />
                            {expiry && !validExpiry && <small className="form-error">Enter a valid future expiry date.</small>}
                          </label>

                          <label>
                            CVV
                            <input
                              value={cvv}
                              inputMode="numeric"
                              maxLength="4"
                              onChange={e => setCvv(e.target.value.replace(/\D/g, ""))}
                              placeholder="•••"
                            />
                          </label>
                        </div>

                        <small>Demo only. Do not enter real card details.</small>
                      </>
                    )}

                    {payment === "netbanking" && (
                      <label>
                        Select your bank
                        <select value={bank} onChange={e => setBank(e.target.value)}>
                          {banks.map(item => <option key={item}>{item}</option>)}
                        </select>
                      </label>
                    )}

                    {payment === "cod" && (
                      <p className="cod-note">
                        Pay in cash when your order arrives. COD is available for orders under ₹5,000.
                      </p>
                    )}
                  </div>
                </section>

                {paymentError && (
                  <div className="payment-error">
                    <X size={17}/>
                    <span>{paymentError}</span>
                    <button onClick={() => setPaymentError("")}>DISMISS</button>
                  </div>
                )}

                <div className="secure-note">
                  <ShieldCheck size={18}/>
                  <span>
                    <b>Safe, secure & simulated.</b>
                    This assignment does not connect to a payment gateway or store payment details.
                  </span>
                </div>
              </div>

              <OrderSummary
                subtotal={subtotal}
                mrpTotal={mrpTotal}
                productSavings={productSavings}
                couponDiscount={couponDiscount}
                delivery={delivery}
                total={total}
                buttonText={processing ? "PROCESSING..." : `PAY ${money(total)}`}
                onContinue={placeOrder}
                disabled={!paymentValid || processing || bag.length === 0}
                checkout
              />
            </div>
          </section>
        )}

        {screen === "success" && order && (
          <section className="success-page">
            <div className="success-confetti">✳　✦　✳　✧　✳</div>
            <div className="success-icon"><Check size={38}/></div>
            <p className="eyebrow">THAT'S A WRAP</p>
            <h1>You're all<br/><em>set.</em></h1>
            <p className="success-lede">
              Your next favourite is officially on its way.
              Thanks for moving different.
            </p>

            <div className="receipt">
              <div className="receipt-head">
                <span>QUICKEEE<span className="orange">.</span></span>
                <span className="paid-label"><CheckCircle2 size={14}/> ORDER CONFIRMED</span>
              </div>

              <div className="receipt-main">
                <div><small>ORDER ID</small><b>{order.id}</b></div>
                <div><small>AMOUNT PAID</small><b>{money(order.amount)}</b></div>
                <div><small>PAYMENT METHOD</small><b>{order.method}</b></div>
                <div><small>ORDER DATE</small><b>{order.date}</b></div>
              </div>

              <div className="receipt-items">
                <b>IN YOUR ORDER</b>
                {order.items.map(item => (
                  <div key={`${item.id}-${item.size}`}>
                    <span>{item.name} · {item.size} × {item.qty}</span>
                    <b>{money(item.price * item.qty)}</b>
                  </div>
                ))}
              </div>

              <div className="delivery-estimate">
                <Truck size={19}/>
                <div>
                  <b>Estimated delivery</b>
                  <span>
                    {new Date(Date.now() + 5 * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}
                    {" – "}
                    {new Date(Date.now() + 7 * 86400000).toLocaleDateString("en-IN", { day: "numeric", month: "long" })}
                  </span>
                </div>
              </div>
            </div>

            <div className="receipt-actions">
              <button className="btn btn-light" onClick={downloadReceipt}>
                <Download size={16}/> DOWNLOAD RECEIPT
              </button>
              <button className="btn btn-light" onClick={shareReceipt}>
                <Share2 size={16}/> SHARE RECEIPT
              </button>
            </div>

            <button className="btn btn-dark" onClick={startShopping}>
              CONTINUE SHOPPING <ArrowRight size={16}/>
            </button>

            <p className="mock-disclaimer">
              DEMO ORDER · NO REAL PAYMENT WAS PROCESSED
            </p>
          </section>
        )}
      </main>

      {footer}
    </div>
  );
}

function CouponCard({
  coupon,
  expanded,
  applied,
  locked = false,
  onExpand,
  onApply,
  onCopy
}) {
  return (
    <article className={`coupon-card ${locked ? "locked" : ""} ${applied ? "coupon-applied" : ""}`}>
      <div className="coupon-ticket">
        <b>{coupon.type === "flat" ? money(coupon.value) : `${coupon.value}%`}</b>
        <span>OFF</span>
      </div>

      <div className="coupon-details">
        <div className="coupon-title-line">
          <h3>{coupon.title}</h3>
          {applied && <span className="applied-pill"><Check size={12}/> APPLIED</span>}
        </div>

        <p>{coupon.description}</p>
        <code>{coupon.code}</code>
        <small>Min. order {money(coupon.min)} · Expires {coupon.expiry}</small>

        {locked && (
          <small className="unlock-msg">
            Add {money(coupon.min - (window.__quickeeeSubtotal || 0))} more to unlock.
          </small>
        )}

        <button className="terms-toggle" onClick={onExpand}>
          {expanded ? "Hide terms" : "View terms"} <ChevronDown size={13}/>
        </button>

        {expanded && (
          <div className="coupon-terms">
            {coupon.description}. Minimum order value: {money(coupon.min)}.
            Only one coupon can be applied per order.
          </div>
        )}
      </div>

      <div className="coupon-actions">
        <button className="copy-code" onClick={onCopy}><Copy size={13}/> COPY</button>
        <button disabled={locked} className="coupon-use" onClick={onApply}>
          {applied ? "APPLIED" : locked ? "LOCKED" : "APPLY"}
        </button>
      </div>
    </article>
  );
}

function OrderSummary({
  subtotal,
  mrpTotal,
  productSavings,
  couponDiscount,
  delivery,
  total,
  buttonText,
  onContinue,
  disabled = false,
  checkout = false
}) {
  return (
    <aside className={`summary-card ${checkout ? "checkout-summary" : ""}`}>
      <p className="eyebrow">THE BREAKDOWN</p>
      <h3>Order summary</h3>

      <div className="summary-row">
        <span>Total MRP</span>
        <b>{money(mrpTotal)}</b>
      </div>

      <div className="summary-row">
        <span>Subtotal</span>
        <b>{money(subtotal)}</b>
      </div>

      <div className="summary-row">
        <span>Discount on products</span>
        <b className="green">− {money(productSavings)}</b>
      </div>

      {couponDiscount > 0 && (
        <div className="summary-row">
          <span>Coupon discount</span>
          <b className="green">− {money(couponDiscount)}</b>
        </div>
      )}

      <div className="summary-row">
        <span>Delivery fee</span>
        <b>{delivery === 0 ? <span className="green">FREE</span> : money(delivery)}</b>
      </div>

      <div className="summary-divider"/>

      <div className="summary-total">
        <span>Amount payable</span>
        <b>{money(total)}</b>
      </div>

      <button
        className="btn btn-dark full"
        disabled={disabled || total <= 0}
        onClick={onContinue}
      >
        {buttonText} <ArrowRight size={16}/>
      </button>

      <div className="summary-foot">
        <ShieldCheck size={15}/> SECURE CHECKOUT · NO SURPRISES
      </div>
    </aside>
  );
}

export default App;
