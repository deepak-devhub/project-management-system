from datetime import datetime
from sqlalchemy.orm import Session
from app.models.token import RefreshToken
from app.core.security import get_password_hash, verify_password


class RefreshTokenRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, user_id: int, token: str, expires_at: datetime) -> RefreshToken:
        hashed_token = get_password_hash(token)
        refresh_token = RefreshToken(
            user_id=user_id,
            token=hashed_token,
            expires_at=expires_at,
        )
        self.db.add(refresh_token)
        self.db.commit()
        self.db.refresh(refresh_token)
        return refresh_token

    def get_by_token(self, token: str) -> RefreshToken:
        stored_tokens = self.db.query(RefreshToken).filter(
            RefreshToken.is_revoked == False,
            RefreshToken.expires_at > datetime.now(),
        ).all()

        for stored_token in stored_tokens:
            try:
                if verify_password(token, stored_token.token):
                    return stored_token
            except Exception:
                continue

        return None

    def get_by_user_id(self, user_id: int):
        return self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user_id,
            RefreshToken.is_revoked == False,
            RefreshToken.expires_at > datetime.now(),
        ).all()

    def revoke(self, token: str) -> bool:
        refresh_token = self.get_by_token(token)
        if refresh_token:
            refresh_token.is_revoked = True
            self.db.commit()
            return True
        return False

    def revoke_all_for_user(self, user_id: int) -> int:
        count = self.db.query(RefreshToken).filter(
            RefreshToken.user_id == user_id
        ).update({"is_revoked": True})
        self.db.commit()
        return count

    def delete_expired(self) -> int:
        count = self.db.query(RefreshToken).filter(
            RefreshToken.expires_at <= datetime.now()
        ).delete()
        self.db.commit()
        return count
