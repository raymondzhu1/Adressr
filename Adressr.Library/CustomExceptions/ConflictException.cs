namespace Adressr.Library.CustomExceptions
{
    public class ConflictException : Exception
    {
        public ConflictException(string message): base(message) { }
    }
}
