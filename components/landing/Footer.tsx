import { restaurant } from "@/data/restaurant";

export default function Footer() {
  return (
    <footer className="bg-zq-bg pb-[50px] text-[14px] text-zq-text">
      <div className="container-bs mt-6 border-t border-white/[0.07] py-[25px] text-center">
        <p>
          © <span>Copyright</span> <strong className="px-1 font-bold">{restaurant.name}</strong>{" "}
          <span>All Rights Reserved</span>
        </p>
      </div>
    </footer>
  );
}
