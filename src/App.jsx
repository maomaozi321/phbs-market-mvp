import { useEffect, useMemo, useState } from "react";
import "./App.css";

const STORAGE_KEYS = {
  listings: "phbs-market-red-listings",
  activated: "phbs-market-red-activated",
  profile: "phbs-market-red-profile",
  notifications: "phbs-market-red-notifications",
};

const categories = ["All", "kitchen", "Bed", "Electricity", "consumables", "Study", "Others"];

const defaultImage =
  "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=900&q=80";

const initialListings = [
  {
    id: 1,
    title: "Kitchen Starter Set",
    category: "kitchen",
    price: "£18",
    priceValue: 18,
    pricingType: "fixed",
    description:
      "Includes pan, plates, bowls and basic cutlery. Suitable for incoming students moving into dorms.",
    image:
      "https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=900&q=80",
    sellerName: "Emily Chen",
    ownerId: "user_2",
    createdAt: "2026-05-12T10:30:00",
    status: "available",
    likes: 12,
    comments: ["Is it still available?", "Can I pick it up this weekend?"],
  },
  {
    id: 2,
    title: "Single Bed Duvet + Pillow",
    category: "Bed",
    price: "Negotiable",
    priceValue: 0,
    pricingType: "negotiable",
    description:
      "Clean and lightly used bedding set. Price can be discussed depending on pick-up time.",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
    sellerName: "Luna Wang",
    ownerId: "user_3",
    createdAt: "2026-05-11T12:00:00",
    status: "available",
    likes: 7,
    comments: [],
  },
  {
    id: 3,
    title: "Desk Lamp",
    category: "Electricity",
    price: "£8",
    priceValue: 8,
    pricingType: "fixed",
    description:
      "Adjustable brightness. Good for late-night study and exam preparation.",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=900&q=80",
    sellerName: "Jason Li",
    ownerId: "user_4",
    createdAt: "2026-05-10T09:20:00",
    status: "available",
    likes: 5,
    comments: ["Can you send more pictures?"],
  },
  {
    id: 4,
    title: "Econometrics Notes",
    category: "Study",
    price: "Free",
    priceValue: 0,
    pricingType: "fixed",
    description:
      "Summary notes for econometrics revision. Digital version available.",
    image:
      "https://images.unsplash.com/photo-1517842645767-c639042777db?auto=format&fit=crop&w=900&q=80",
    sellerName: "You",
    ownerId: "me",
    createdAt: "2026-05-09T16:40:00",
    status: "available",
    likes: 16,
    comments: ["Very useful for revision."],
  },
];

const initialNotifications = [
  {
    id: 1,
    type: "system",
    title: "Storage reminder",
    body: "System notifications will stay pinned here, including Reserve requests, storage codes and pick-up reminders.",
    code: "DEMO01",
    createdAt: "2026-05-12T10:00:00",
  },
];

function loadStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

function generateCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-GB", {
    month: "short",
    day: "numeric",
  });
}

function normalizeExistingListing(item) {
  const categoryMap = {
    Kitchen: "kitchen",
    Consumables: "consumables",
  };

  return {
    ...item,
    category: categoryMap[item.category] || item.category || "Others",
    price:
      item.pricingType === "negotiable"
        ? "Negotiable"
        : String(item.price || "").replace("拢", "£"),
  };
}

function App() {
  const [currentPage, setCurrentPage] = useState("home");

  const [listings, setListings] = useState(() =>
    loadStorage(STORAGE_KEYS.listings, initialListings).map(normalizeExistingListing)
  );

  const [notifications, setNotifications] = useState(() =>
    loadStorage(STORAGE_KEYS.notifications, initialNotifications)
  );

  const [isActivated, setIsActivated] = useState(() =>
    loadStorage(STORAGE_KEYS.activated, false)
  );

  const [profile, setProfile] = useState(() =>
    loadStorage(STORAGE_KEYS.profile, {
      name: "PHBS Student",
      email: "",
      paymentQr: "Not uploaded",
    })
  );

  const [keyword, setKeyword] = useState("");
  const [activeCategories, setActiveCategories] = useState(["All"]);
  const [sortBy, setSortBy] = useState("newest");

  const [modal, setModal] = useState(null);
  const [selectedListing, setSelectedListing] = useState(null);
  const [reservePrice, setReservePrice] = useState("");

  const [loginForm, setLoginForm] = useState({
    email: "",
    password: "",
  });

  const [activationForm, setActivationForm] = useState({
    name: "",
    email: "",
    password: "",
    paymentQr: "",
  });

  const [postForm, setPostForm] = useState({
    title: "",
    category: "kitchen",
    pricingType: "fixed",
    price: "",
    image: "",
    description: "",
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.listings, JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.activated, JSON.stringify(isActivated));
  }, [isActivated]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  }, [profile]);

  const availableListings = useMemo(() => {
    const keywordText = keyword.trim().toLowerCase();

    const result = listings.filter((item) => {
      const matchKeyword =
        item.title.toLowerCase().includes(keywordText) ||
        item.description.toLowerCase().includes(keywordText) ||
        item.category.toLowerCase().includes(keywordText);

      const matchCategory =
        activeCategories.includes("All") || activeCategories.includes(item.category);

      return matchKeyword && matchCategory;
    });

    return [...result].sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt) - new Date(a.createdAt);
      }

      if (sortBy === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }

      if (sortBy === "priceHigh") {
        return b.priceValue - a.priceValue;
      }

      if (sortBy === "priceLow") {
        return a.priceValue - b.priceValue;
      }

      return 0;
    });
  }, [listings, keyword, activeCategories, sortBy]);

  const mySellListings = listings.filter((item) => item.ownerId === "me");
  const myReservations = listings.filter((item) => item.reservedBy === "You");
  const soldListings = listings.filter(
    (item) => item.ownerId === "me" && item.status === "completed"
  );
  const likedListings = listings.filter((item) => item.likedByMe);

  const awaitingStorageOrders = listings.filter(
    (item) => item.status === "awaiting_storage"
  );

  const awaitingPickupOrders = listings.filter((item) => item.status === "in_storage");

  function goToPage(page) {
    setModal(null);
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goToSell() {
    if (!isActivated) {
      goToPage("login");
      return;
    }

    goToPage("sell");
  }

  function toggleCategory(category) {
    if (category === "All") {
      setActiveCategories(["All"]);
      return;
    }

    setActiveCategories((current) => {
      const withoutAll = current.filter((item) => item !== "All");

      if (withoutAll.includes(category)) {
        const next = withoutAll.filter((item) => item !== category);
        return next.length ? next : ["All"];
      }

      return [...withoutAll, category];
    });
  }

  function openProtectedModal(type) {
    if (!isActivated) {
      goToPage("login");
      return;
    }

    setModal(type);
  }

  function handlePostChange(event) {
    const { name, value } = event.target;

    setPostForm({
      ...postForm,
      [name]: value,
    });
  }

  function handlePublish(event) {
    event.preventDefault();

    if (!isActivated) {
      goToPage("login");
      return;
    }

    const isFixedPrice = postForm.pricingType === "fixed";
    const priceValue = isFixedPrice ? Number(postForm.price || 0) : 0;

    const newListing = {
      id: Date.now(),
      title: postForm.title,
      category: postForm.category,
      pricingType: postForm.pricingType,
      price: isFixedPrice ? `£${postForm.price}` : "Negotiable",
      priceValue,
      description: postForm.description,
      image: postForm.image || defaultImage,
      sellerName: profile.name || "You",
      ownerId: "me",
      createdAt: new Date().toISOString(),
      status: "available",
      likes: 0,
      comments: [],
    };

    setListings([newListing, ...listings]);

    setPostForm({
      title: "",
      category: "kitchen",
      pricingType: "fixed",
      price: "",
      image: "",
      description: "",
    });

    setModal(null);
    goToPage("home");
  }

  function openListingDetail(item) {
    setSelectedListing(item);
    setReservePrice("");
    setModal("detail");
  }

  function toggleLike(listingId) {
    setListings((current) =>
      current.map((item) => {
        if (item.id !== listingId) return item;

        const liked = Boolean(item.likedByMe);

        return {
          ...item,
          likedByMe: !liked,
          likes: liked ? item.likes - 1 : item.likes + 1,
        };
      })
    );

    setSelectedListing((current) => {
      if (!current || current.id !== listingId) return current;

      const liked = Boolean(current.likedByMe);

      return {
        ...current,
        likedByMe: !liked,
        likes: liked ? current.likes - 1 : current.likes + 1,
      };
    });
  }

  function beginReserve(item) {
    if (!isActivated) {
      goToPage("login");
      return;
    }

    if (item.ownerId === "me") {
      return;
    }

    setSelectedListing(item);
    setReservePrice("");
    setModal("reserve");
  }

  function confirmReserve() {
    if (!selectedListing) return;

    const code = generateCode();
    const finalPrice =
      selectedListing.pricingType === "negotiable"
        ? reservePrice || "Negotiated price"
        : selectedListing.price;

    setListings((current) =>
      current.map((item) => {
        if (item.id !== selectedListing.id) return item;

        return {
          ...item,
          status: "awaiting_storage",
          reserveCode: code,
          pickupCode: code,
          reservedBy: "You",
          reservePrice: finalPrice,
          reservedAt: new Date().toISOString(),
        };
      })
    );

    setNotifications((current) => [
      {
        id: Date.now(),
        type: "system",
        title: "Reserve confirmed",
        body: `You reserved ${selectedListing.title}. The 6-digit storage code has been generated.`,
        code,
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);

    setModal(null);
    setSelectedListing(null);
  }

  function handleLogin(event) {
    event.preventDefault();

    if (!loginForm.email.endsWith("@stu.pku.org.uk")) {
      alert("Please use a valid @stu.pku.org.uk student email.");
      return;
    }

    setIsActivated(true);
    setProfile((current) => ({
      ...current,
      name: current.name || "PHBS Student",
      email: loginForm.email,
    }));

    goToPage("home");
  }

  function activateAccount(event) {
    event.preventDefault();

    if (!activationForm.email.endsWith("@stu.pku.org.uk")) {
      alert("Please use a valid @stu.pku.org.uk student email.");
      return;
    }

    setIsActivated(true);
    setProfile({
      name: activationForm.name || "PHBS Student",
      email: activationForm.email,
      paymentQr: activationForm.paymentQr || "Demo QR uploaded",
    });

    setNotifications((current) => [
      {
        id: Date.now(),
        type: "system",
        title: "Account activated",
        body: "Your account is activated. You can now publish listings and Reserve items.",
        code: "ACTIVE",
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);

    goToPage("home");
  }

  function confirmStorage(listingId) {
    setListings((current) =>
      current.map((item) => {
        if (item.id !== listingId) return item;

        return {
          ...item,
          status: "in_storage",
          storageDate: new Date().toISOString(),
        };
      })
    );

    const item = listings.find((listing) => listing.id === listingId);

    setNotifications((current) => [
      {
        id: Date.now(),
        type: "system",
        title: "Item checked in",
        body: `${item?.title || "The item"} has been checked into storage. Buyer can pick it up with the same 6-digit code.`,
        code: item?.pickupCode || "------",
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);
  }

  function confirmPickup(listingId) {
    setListings((current) =>
      current.map((item) => {
        if (item.id !== listingId) return item;

        return {
          ...item,
          status: "completed",
          completedAt: new Date().toISOString(),
        };
      })
    );

    const item = listings.find((listing) => listing.id === listingId);

    setNotifications((current) => [
      {
        id: Date.now(),
        type: "system",
        title: "Transaction completed",
        body: `${item?.title || "The item"} has been picked up. The transaction is completed.`,
        code: item?.pickupCode || "------",
        createdAt: new Date().toISOString(),
      },
      ...current,
    ]);
  }

  function resetDemo() {
    localStorage.removeItem(STORAGE_KEYS.listings);
    localStorage.removeItem(STORAGE_KEYS.activated);
    localStorage.removeItem(STORAGE_KEYS.profile);
    localStorage.removeItem(STORAGE_KEYS.notifications);
    window.location.reload();
  }

  function renderHomePage() {
    return (
      <main className="page-shell marketplace-page">
        <section className="market-toolbar">
          <label className="search-box">
            <span>Search</span>
            <input
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="Search for items..."
            />
          </label>

          <div className="filter-line">
            <div className="category-pills">
              {categories.map((category) => (
                <button
                  key={category}
                  className={activeCategories.includes(category) ? "active" : ""}
                  onClick={() => toggleCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <select value={sortBy} onChange={(event) => setSortBy(event.target.value)}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priceHigh">Price high to low</option>
              <option value="priceLow">Price low to high</option>
            </select>
          </div>
        </section>

        <section className="listing-grid">
          {availableListings.map((item) => (
            <article className="listing-card" key={item.id} onClick={() => openListingDetail(item)}>
              <div className="listing-image">
                <img src={item.image} alt={item.title} />
                {item.status !== "available" && <span>Unavailable</span>}
              </div>

              <div className="listing-body">
                <div className="listing-title-row">
                  <h2>{item.title}</h2>
                  <strong>{item.pricingType === "negotiable" ? "Negotiable" : item.price}</strong>
                </div>
                <p>{item.description}</p>
                <div className="listing-meta">
                  <span>{item.category}</span>
                  <span>{formatDate(item.createdAt)}</span>
                </div>
              </div>
            </article>
          ))}
        </section>

        {availableListings.length === 0 && (
          <div className="empty-state">No listings found. Try another keyword or category.</div>
        )}
      </main>
    );
  }

  function renderLoginPage() {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Welcome back</h1>
          <p>Sign in to your PHBS Market account</p>

          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              Email
              <input
                type="email"
                value={loginForm.email}
                onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
                placeholder="yourname@stu.pku.org.uk"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={loginForm.password}
                onChange={(event) =>
                  setLoginForm({ ...loginForm, password: event.target.value })
                }
                placeholder="Enter your password"
                required
              />
            </label>

            <button type="submit">Sign In</button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <button onClick={() => goToPage("register")}>Register</button>
          </p>
        </section>
      </main>
    );
  }

  function renderRegisterPage() {
    return (
      <main className="auth-page">
        <section className="auth-card">
          <h1>Create your account</h1>
          <p>Use your PHBS UK student email to join PHBS Market</p>

          <form className="auth-form" onSubmit={activateAccount}>
            <label>
              Name
              <input
                value={activationForm.name}
                onChange={(event) =>
                  setActivationForm({ ...activationForm, name: event.target.value })
                }
                placeholder="Your name"
              />
            </label>

            <label>
              Email
              <input
                type="email"
                value={activationForm.email}
                onChange={(event) =>
                  setActivationForm({ ...activationForm, email: event.target.value })
                }
                placeholder="yourname@stu.pku.org.uk"
                required
              />
            </label>

            <label>
              Password
              <input
                type="password"
                value={activationForm.password}
                onChange={(event) =>
                  setActivationForm({ ...activationForm, password: event.target.value })
                }
                placeholder="Create a password"
                required
              />
            </label>

            <label>
              Payment QR note
              <input
                value={activationForm.paymentQr}
                onChange={(event) =>
                  setActivationForm({ ...activationForm, paymentQr: event.target.value })
                }
                placeholder="Demo: enter any payment note"
              />
            </label>

            <p className="donation-note">
              Activation requires a £1 platform donation. This MVP demo skips real
              payment verification.
            </p>

            <button type="submit">Register and Activate</button>
          </form>
        </section>
      </main>
    );
  }

  function renderSellPage() {
    return (
      <main className="page-shell sell-page">
        <h1>Post an Item</h1>

        <form className="sell-card" onSubmit={handlePublish}>
          <label>
            Title *
            <input
              name="title"
              value={postForm.title}
              onChange={handlePostChange}
              placeholder="e.g. Rice cooker"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={postForm.description}
              onChange={handlePostChange}
              placeholder="Describe condition, pick-up notes, suitable users..."
            />
          </label>

          <fieldset>
            <legend>Category *</legend>
            <div className="category-pills form-pills">
              {categories
                .filter((item) => item !== "All")
                .map((category) => (
                  <button
                    type="button"
                    key={category}
                    className={postForm.category === category ? "active" : ""}
                    onClick={() => setPostForm({ ...postForm, category })}
                  >
                    {category}
                  </button>
                ))}
            </div>
          </fieldset>

          <fieldset>
            <legend>Pricing *</legend>
            <div className="pricing-options">
              <button
                type="button"
                className={postForm.pricingType === "fixed" ? "active" : ""}
                onClick={() => setPostForm({ ...postForm, pricingType: "fixed" })}
              >
                <strong>Fixed price</strong>
                <span>Set a clear amount</span>
              </button>

              <button
                type="button"
                className={postForm.pricingType === "negotiable" ? "active" : ""}
                onClick={() => setPostForm({ ...postForm, pricingType: "negotiable" })}
              >
                <strong>Negotiable</strong>
                <span>Chat first</span>
              </button>
            </div>
          </fieldset>

          {postForm.pricingType === "fixed" && (
            <label>
              Price
              <input
                name="price"
                type="number"
                value={postForm.price}
                onChange={handlePostChange}
                placeholder="e.g. 15"
                required
              />
            </label>
          )}

          <label>
            Image URL
            <input
              name="image"
              value={postForm.image}
              onChange={handlePostChange}
              placeholder="Paste an image URL, or leave empty for a placeholder"
            />
          </label>

          <button className="submit-button" type="submit">
            Post Item
          </button>
        </form>
      </main>
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={() => goToPage("home")}>
          PHBS Market
        </button>

        <nav className="nav-actions" aria-label="Primary navigation">
          {!isActivated ? (
            <>
              <button onClick={() => goToPage("login")}>Login</button>
              <button onClick={() => goToPage("register")}>Register</button>
            </>
          ) : (
            <>
              <button onClick={() => goToPage("home")}>Home</button>
              <button onClick={goToSell}>Sell</button>
              <button className="icon-button" aria-label="Messages">
                ✉
              </button>
              <button className="avatar-button" aria-label="Profile">
                {(profile.name || profile.email || "P").charAt(0).toUpperCase()}
              </button>
            </>
          )}
        </nav>
      </header>

      {currentPage === "home" && renderHomePage()}
      {currentPage === "login" && renderLoginPage()}
      {currentPage === "register" && renderRegisterPage()}
      {currentPage === "sell" && renderSellPage()}

      {modal === "detail" && selectedListing && (
        <div className="modal-overlay">
          <div className="modal detail-modal">
            <button className="close-button floating" onClick={() => setModal(null)}>
              ×
            </button>

            <img className="detail-image" src={selectedListing.image} alt={selectedListing.title} />

            <div className="detail-content">
              <span className="category-badge">{selectedListing.category}</span>
              <h2>{selectedListing.title}</h2>

              <div className="detail-price-row">
                <strong>
                  {selectedListing.pricingType === "negotiable"
                    ? "Negotiable"
                    : selectedListing.price}
                </strong>
                <button onClick={() => toggleLike(selectedListing.id)}>
                  {selectedListing.likedByMe ? "Liked" : "Like"} · {selectedListing.likes}
                </button>
              </div>

              <p>{selectedListing.description}</p>

              <div className="seller-box">
                <div>
                  <span>Seller</span>
                  <strong>{selectedListing.sellerName}</strong>
                </div>
                <small>View seller profile</small>
              </div>

              {selectedListing.ownerId === "me" ? (
                <button className="full-button secondary">Edit my listing</button>
              ) : (
                <div className="detail-actions">
                  <button>Chat with seller</button>
                  <button onClick={() => beginReserve(selectedListing)}>Reserve</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {modal === "reserve" && selectedListing && (
        <div className="modal-overlay">
          <div className="modal compact-modal">
            <div className="modal-header">
              <div>
                <p className="eyebrow red">Reserve Item</p>
                <h2>Confirm Reserve</h2>
              </div>
              <button className="close-button" onClick={() => setModal(null)}>
                ×
              </button>
            </div>

            <div className="reserve-summary">
              <strong>{selectedListing.title}</strong>
              <p>{selectedListing.price}</p>

              {selectedListing.pricingType === "negotiable" && (
                <label>
                  Final negotiated price
                  <input
                    value={reservePrice}
                    onChange={(event) => setReservePrice(event.target.value)}
                    placeholder="e.g. £20"
                    required
                  />
                </label>
              )}

              <p className="muted">
                After Reserve, this item will leave the public browsing list and enter
                the storage workflow.
              </p>

              <button className="full-button" onClick={confirmReserve}>
                Confirm Reserve
              </button>
            </div>
          </div>
        </div>
      )}

      <button className="reset-demo" onClick={resetDemo}>
        Reset demo
      </button>

      <div hidden>
        {mySellListings.length}
        {myReservations.length}
        {soldListings.length}
        {likedListings.length}
        {awaitingStorageOrders.length}
        {awaitingPickupOrders.length}
        <button onClick={() => openProtectedModal("post")}>Hidden legacy post</button>
        <button onClick={() => confirmStorage(0)}>Hidden storage</button>
        <button onClick={() => confirmPickup(0)}>Hidden pickup</button>
      </div>
    </div>
  );
}

export default App;
